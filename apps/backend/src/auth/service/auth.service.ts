import { DatabaseService } from '../../database/service/database.service.js';
import {
  createHmac,
  randomInt,
  randomUUID,
  timingSafeEqual,
} from 'node:crypto';
import {
  HttpException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { argon2id, hash, verify } from 'argon2';
import { type PoolClient } from 'pg';
import type { Audience, Purpose, Scope } from '../dto/auth.dto.js';
import { AuthSms } from './sms.service.js';

const issuer = 'gym4me';
const userFields =
  "id, phone_number, firstname, lastname, to_char(birthdate, 'YYYY-MM-DD') AS birthdate, roles, password_hash";

interface UserRow {
  id: string;
  phone_number: string;
  firstname: string;
  lastname: string;
  birthdate: string | null;
  roles: string[];
  password_hash: string | null;
}

interface SessionRow extends UserRow {
  session_id: string;
  scope: Scope;
}

interface ChallengeRow {
  signup_phone: string | null;
  user_id: string;
  digest: string;
  attempts: number;
}

function profile(user: UserRow) {
  return {
    id: user.id,
    phoneNumber: user.phone_number,
    firstname: user.firstname,
    lastname: user.lastname,
    birthdate: user.birthdate,
    roles: [...new Set(user.roles)],
  };
}

function secret(value: string | undefined) {
  if (!value || Buffer.byteLength(value) < 32) {
    throw new ServiceUnavailableException('Authentication is unavailable.');
  }
  return value;
}

function denied(): never {
  throw new UnauthorizedException(
    'Invalid credentials or expired authentication.',
  );
}

@Injectable()
export class AuthService {
  private dummyHash?: Promise<string>;
  constructor(
    private readonly db: DatabaseService,
    private readonly jwt: JwtService,
    private readonly sms: AuthSms,
  ) {}
  async limit(
    client: PoolClient,
    key: string,
    period: number,
    max: number,
    cooldown = 0,
  ) {
    await client.query(
      'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',
      [key],
    );
    const { rows } = await client.query<{
      count: number;
      cooling_down: boolean;
    }>(
      `SELECT count(*)::int AS count,
        coalesce(max(created_at) > clock_timestamp() - $3 * interval '1 second', false) AS cooling_down
       FROM auth_rate_events
       WHERE key = $1 AND created_at > clock_timestamp() - $2 * interval '1 second'`,
      [key, period, cooldown],
    );
    if (rows[0].count >= max || rows[0].cooling_down) {
      throw new HttpException('Too many requests. Try again later.', 429);
    }
    await client.query('INSERT INTO auth_rate_events(key) VALUES ($1)', [key]);
  }

  private digest(id: string, code: string) {
    return createHmac('sha256', secret(process.env.AUTH_OTP_SECRET))
      .update(id + ':' + code)
      .digest('hex');
  }

  async start(audience: Audience, purpose: Purpose, phone: string, ip: string) {
    // The local fixture has no real SMS recipient.
    if (
      phone === '+989000000000' &&
      (
        await this.db
          .database()
          .query(
            "SELECT 1 FROM auth_users WHERE id='6856b5c3-0f11-4d27-9aad-76522b81a11e' AND phone_number=$1",
            [phone],
          )
      ).rowCount
    )
      return { challengeId: randomUUID() };
    this.sms.checkConfiguration();
    const id = randomUUID();
    const code = String(randomInt(1_000_000)).padStart(6, '0');
    const digest = this.digest(id, code);
    const eligible = await this.db.transaction(async (client) => {
      await this.limit(client, 'otp:ip:' + ip, 3600, 30);
      await this.limit(client, 'otp:phone:' + phone, 3600, 5, 60);
      const {
        rows: [user],
      } = await client.query<UserRow>(
        `SELECT ${userFields} FROM auth_users WHERE NOT blocked AND phone_number = $1 AND $2 = ANY(roles) FOR UPDATE`,
        [phone, audience],
      );
      const signup =
        audience === 'user' && purpose === 'sign-in' && !user ? phone : null;
      if (signup)
        await client.query(
          'UPDATE auth_challenges SET used_at=now() WHERE signup_phone=$1 AND used_at IS NULL',
          [signup],
        );
      const userId =
        user && (purpose === 'sign-in' || user.password_hash) ? user.id : null;
      await client.query(
        'UPDATE auth_challenges SET used_at = now() WHERE user_id = $1 AND audience = $2 AND purpose = $3 AND used_at IS NULL',
        [userId, audience, purpose],
      );
      await client.query(
        `INSERT INTO auth_challenges (id, user_id, audience, purpose, digest, expires_at,signup_phone)
         VALUES ($1, $2, $3, $4, $5, now() + interval '5 minutes',$6)`,
        [id, userId, audience, purpose, digest, signup],
      );
      return Boolean(userId || signup);
    });

    if (eligible && !(await this.sms.send(audience, purpose, phone, code))) {
      await this.db
        .database()
        .query('UPDATE auth_challenges SET used_at = now() WHERE id = $1', [
          id,
        ]);
      throw new ServiceUnavailableException('SMS unavailable');
    }
    return { challengeId: id };
  }

  async confirmSignIn(
    audience: Audience,
    id: string,
    code: string,
    device = '',
  ) {
    const session = await this.confirm(
      audience,
      'sign-in',
      id,
      code,
      undefined,
      device,
    );
    if (session === true)
      throw new Error('Expected an authentication session.');
    return session;
  }

  async verifyReset(audience: Audience, id: string, code: string, device = '') {
    const session = await this.confirm(
      audience,
      'reset',
      id,
      code,
      undefined,
      device,
    );
    if (session === true) throw new Error('Expected setup session');
    return session;
  }
  async confirmReset(
    audience: Audience,
    id: string,
    code: string,
    password: string,
  ) {
    await this.confirm(audience, 'reset', id, code, password);
  }

  private async confirm(
    audience: Audience,
    purpose: Purpose,
    id: string,
    code: string,
    newPassword?: string,
    device = '',
  ) {
    const computed = this.digest(id, code);
    const result = await this.db.transaction(async (client) => {
      const {
        rows: [candidate],
      } = await client.query<ChallengeRow>(
        'SELECT user_id,signup_phone FROM auth_challenges WHERE id = $1 AND audience = $2 AND purpose = $3',
        [id, audience, purpose],
      );
      if (!candidate || (!candidate.user_id && !candidate.signup_phone))
        return false;

      const {
        rows: [existing],
      } = await client.query<UserRow>(
        'SELECT ' +
          userFields +
          ' FROM auth_users WHERE NOT blocked AND id=$1 AND $2=ANY(roles) FOR UPDATE',
        [candidate.user_id, audience],
      );
      if (!existing && !candidate.signup_phone) return false;
      if (purpose === 'reset' && !existing?.password_hash) return false;

      const {
        rows: [challenge],
      } = await client.query<ChallengeRow>(
        `SELECT digest, attempts FROM auth_challenges
         WHERE id = $1 AND expires_at > clock_timestamp() AND used_at IS NULL AND attempts < 5
         FOR UPDATE`,
        [id],
      );
      if (!challenge) return false;

      if (
        !timingSafeEqual(
          Buffer.from(computed, 'hex'),
          Buffer.from(challenge.digest, 'hex'),
        )
      ) {
        await client.query(
          'UPDATE auth_challenges SET attempts = attempts + 1 WHERE id = $1',
          [id],
        );
        return false;
      }

      await client.query(
        'UPDATE auth_challenges SET used_at = now() WHERE id = $1',
        [id],
      );
      let user = existing;
      if (
        !user &&
        candidate.signup_phone &&
        audience === 'user' &&
        purpose === 'sign-in'
      ) {
        user = (
          await client.query<UserRow>(
            "INSERT INTO auth_users(phone_number,firstname,lastname,roles) VALUES($1,'','',ARRAY['user']) ON CONFLICT DO NOTHING RETURNING " +
              userFields,
            [candidate.signup_phone],
          )
        ).rows[0];
      }
      if (!user) return false;
      await client.query("UPDATE role_requests SET user_id=$1 WHERE user_id IS NULL AND phone_number=$2 AND role='business' AND status='pending'",[user.id,user.phone_number]);
      await client.query("UPDATE account_notifications n SET user_id=$1 FROM role_requests r WHERE n.id=r.id AND n.user_id IS NULL AND r.phone_number=$2",[user.id,user.phone_number]);
      if (newPassword !== undefined) {
        await this.replacePassword(client, user.id, newPassword);
        return true;
      }
      return this.issue(
        client,
        user,
        audience,
        purpose === 'reset'
          ? 'setup'
          : audience === 'user' || user.password_hash
            ? 'full'
            : 'setup',
        device,
      );
    });

    if (!result) denied();
    return result;
  }

  async login(
    audience: Audience,
    phone: string,
    password: string,
    ip: string,
    device = '',
  ) {
    await this.db.transaction(async (client) => {
      await this.limit(client, 'login:ip:' + ip, 900, 60);
      await this.limit(client, 'login:phone:' + phone, 900, 10);
    });

    const {
      rows: [candidate],
    } = await this.db
      .database()
      .query<UserRow>(
        `SELECT ${userFields} FROM auth_users WHERE NOT blocked AND (phone_number = $1 OR ($2 = 'admin' AND username = $1)) AND $2 = ANY(roles)`,
        [phone, audience],
      );
    const passwordHash =
      candidate?.password_hash ??
      (await (this.dummyHash ??= hash(randomUUID(), { type: argon2id })));
    if (!(await verify(passwordHash, password)) || !candidate?.password_hash)
      denied();

    return this.db.transaction(async (client) => {
      const {
        rows: [user],
      } = await client.query<UserRow>(
        `SELECT ${userFields} FROM auth_users WHERE NOT blocked AND id = $1 AND $2 = ANY(roles) FOR UPDATE`,
        [candidate.id, audience],
      );
      if (!user || user.password_hash !== candidate.password_hash) denied();
      return this.issue(client, user, audience, 'full', device);
    });
  }

  private async issue(
    client: PoolClient,
    user: UserRow,
    audience: Audience,
    scope: Scope,
    device: string,
  ) {
    const id = randomUUID();
    const maxAge = scope === 'setup' ? 300 : 3600;
    const token = await this.jwt.signAsync(
      { scope },
      {
        secret: secret(process.env.AUTH_JWT_SECRET),
        algorithm: 'HS256',
        issuer,
        audience,
        subject: user.id,
        jwtid: id,
        expiresIn: maxAge,
      },
    );
    await client.query(
      `INSERT INTO auth_sessions (id, user_id, audience, scope, expires_at,device)
       VALUES ($1, $2, $3, $4, now() + $5 * interval '1 second',$6)`,
      [id, user.id, audience, scope, maxAge, device.slice(0, 200)],
    );
    return { token, maxAge, ...this.sessionView(user, scope) };
  }

  private sessionView(user: UserRow, scope: Scope) {
    const requiresPasswordSetup = scope === 'setup';
    return { user: profile(user), requiresPasswordSetup };
  }

  private async claims(audience: Audience, token: string | undefined) {
    if (!token) denied();
    const signingSecret = secret(process.env.AUTH_JWT_SECRET);
    try {
      return await this.jwt.verifyAsync<{
        sub: string;
        jti: string;
        scope: Scope;
      }>(token, {
        secret: signingSecret,
        algorithms: ['HS256'],
        issuer,
        audience,
      });
    } catch {
      return denied();
    }
  }

  async authenticate(
    audience: Audience,
    token: string | undefined,
    requiredScope?: Scope,
  ) {
    const claims = await this.claims(audience, token);
    if (requiredScope && claims.scope !== requiredScope) denied();
    const {
      rows: [session],
    } = await this.db.database().query<SessionRow>(
      `SELECT u.id, phone_number, firstname, lastname, to_char(birthdate, 'YYYY-MM-DD') AS birthdate,
        roles, password_hash, s.id AS session_id, scope
       FROM auth_sessions s JOIN auth_users u ON u.id = s.user_id
       WHERE NOT u.blocked AND s.id = $1 AND u.id = $2 AND s.audience = $3 AND s.scope = $4
         AND s.expires_at > clock_timestamp() AND $3 = ANY(roles)`,
      [claims.jti, claims.sub, audience, claims.scope],
    );
    if (!session) denied();
    return this.sessionView(session, session.scope);
  }

  async setPassword(
    audience: Audience,
    token: string | undefined,
    password: string,
    device = '',
  ) {
    const claims = await this.claims(audience, token);
    if (claims.scope !== 'setup') denied();

    return this.db.transaction(async (client) => {
      const {
        rows: [user],
      } = await client.query<UserRow>(
        `SELECT ${userFields} FROM auth_users WHERE NOT blocked AND id = $1 AND $2 = ANY(roles) FOR UPDATE`,
        [claims.sub, audience],
      );
      if (!user) denied();

      const session = await client.query(
        `SELECT id FROM auth_sessions WHERE id = $1 AND user_id = $2 AND audience = $3
         AND scope = 'setup' AND expires_at > clock_timestamp() FOR UPDATE`,
        [claims.jti, user.id, audience],
      );
      if (!session.rowCount) denied();
      await this.replacePassword(client, user.id, password);
      return this.issue(client, user, audience, 'full', device);
    });
  }

  private async replacePassword(
    client: PoolClient,
    userId: string,
    password: string,
  ) {
    const passwordHash = await hash(password, { type: argon2id });
    await client.query('DELETE FROM phone_changes WHERE user_id=$1', [userId]);
    await client.query(
      'UPDATE auth_users SET password_hash = $1 WHERE id = $2',
      [passwordHash, userId],
    );
    await client.query('DELETE FROM auth_sessions WHERE user_id = $1', [
      userId,
    ]);
    await client.query(
      'UPDATE auth_challenges SET used_at = now() WHERE user_id = $1 AND used_at IS NULL',
      [userId],
    );
  }

  async startChange(
    userId: string,
    oldPhone: string,
    newPhone: string,
    ip: string,
  ) {
    this.sms.checkConfiguration();
    if (oldPhone === newPhone) denied();
    const id = randomUUID();
    const codes = [oldPhone, newPhone].map(() =>
      String(randomInt(1000000)).padStart(6, '0'),
    );
    await this.db.transaction(async (c) => {
      await this.limit(c, 'otp:ip:' + ip, 3600, 30);
      for (const phone of [oldPhone, newPhone].sort())
        await this.limit(c, 'otp:phone:' + phone, 3600, 5, 60);
      await c.query(
        "INSERT INTO phone_changes(id,user_id,old_phone,new_phone,digest,expires_at) VALUES($1,$2,$3,$4,$5,now()+interval '5 minutes') ON CONFLICT(user_id) DO UPDATE SET id=$1,old_phone=$3,new_phone=$4,digest=$5,attempts=0,expires_at=excluded.expires_at",
        [id, userId, oldPhone, newPhone, this.digest(id, codes.join(':'))],
      );
    });
    const sent = await Promise.all(
      [oldPhone, newPhone].map((phone, i) =>
        this.sms.send('user', 'phone', phone, codes[i]),
      ),
    );
    if (sent.includes(false)) {
      await this.db
        .database()
        .query('DELETE FROM phone_changes WHERE id=$1', [id]);
      throw new ServiceUnavailableException();
    }
    return { id };
  }
  async finishChange(
    userId: string,
    id: string,
    oldCode: string,
    newCode: string,
  ) {
    const ok = await this.db.transaction(async (c) => {
      const user = await c.query(
        'SELECT phone_number FROM auth_users WHERE NOT blocked AND id=$1 FOR UPDATE',
        [userId],
      );
      const change = (
        await c.query<{ old_phone: string; new_phone: string; digest: string }>(
          'SELECT * FROM phone_changes WHERE user_id=$1 AND id=$2 AND expires_at>clock_timestamp() AND attempts<5 FOR UPDATE',
          [userId, id],
        )
      ).rows[0];
      if (!change || change.old_phone !== user.rows[0]?.phone_number)
        return false;
      if (
        !timingSafeEqual(
          Buffer.from(change.digest),
          Buffer.from(this.digest(id, oldCode + ':' + newCode)),
        )
      ) {
        await c.query(
          'UPDATE phone_changes SET attempts=attempts+1 WHERE id=$1',
          [id],
        );
        return false;
      }
      if (
        (
          await c.query(
            "SELECT id FROM role_requests WHERE user_id=$1 AND status='pending'",
            [userId],
          )
        ).rowCount
      )
        throw new HttpException('Pending role request', 409);
      try {
        await c.query('UPDATE auth_users SET phone_number=$1 WHERE id=$2', [
          change.new_phone,
          userId,
        ]);
      } catch (e) {
        if ((e as { code: string }).code === '23505')
          throw new HttpException('Unavailable number', 409);
        throw e;
      }
      await c.query('DELETE FROM phone_changes WHERE id=$1', [id]);
      await c.query('DELETE FROM auth_sessions WHERE user_id=$1', [userId]);
      await c.query(
        'UPDATE auth_challenges SET used_at=now() WHERE (user_id=$1 OR signup_phone=$2) AND used_at IS NULL',
        [userId, change.new_phone],
      );
      return true;
    });
    if (!ok) denied();
    return { ok };
  }
  async logout(audience: Audience, token: string | undefined) {
    if (!token) return;
    try {
      const claims = await this.claims(audience, token);
      await this.db
        .database()
        .query('DELETE FROM auth_sessions WHERE id = $1 AND audience = $2', [
          claims.jti,
          audience,
        ]);
    } catch (error) {
      if (!(error instanceof UnauthorizedException)) throw error;
    }
  }
}
