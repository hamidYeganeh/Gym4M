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
  birthdate: string;
  roles: string[];
  password_hash: string | null;
}

interface SessionRow extends UserRow {
  session_id: string;
  scope: Scope;
}

interface ChallengeRow {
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
  private async limit(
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
        `SELECT ${userFields} FROM auth_users WHERE phone_number = $1 AND $2 = ANY(roles) FOR UPDATE`,
        [phone, audience],
      );
      const userId =
        user && (purpose === 'sign-in' || user.password_hash) ? user.id : null;
      await client.query(
        'UPDATE auth_challenges SET used_at = now() WHERE user_id = $1 AND audience = $2 AND purpose = $3 AND used_at IS NULL',
        [userId, audience, purpose],
      );
      await client.query(
        `INSERT INTO auth_challenges (id, user_id, audience, purpose, digest, expires_at)
         VALUES ($1, $2, $3, $4, $5, now() + interval '5 minutes')`,
        [id, userId, audience, purpose, digest],
      );
      return Boolean(userId);
    });

    if (eligible && !(await this.sms.send(audience, purpose, phone, code))) {
      await this.db
        .database()
        .query('UPDATE auth_challenges SET used_at = now() WHERE id = $1', [
          id,
        ]);
    }
    return { challengeId: id };
  }

  async confirmSignIn(audience: Audience, id: string, code: string) {
    const session = await this.confirm(audience, 'sign-in', id, code);
    if (session === true)
      throw new Error('Expected an authentication session.');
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
  ) {
    const computed = this.digest(id, code);
    const result = await this.db.transaction(async (client) => {
      const {
        rows: [candidate],
      } = await client.query<ChallengeRow>(
        'SELECT user_id FROM auth_challenges WHERE id = $1 AND audience = $2 AND purpose = $3',
        [id, audience, purpose],
      );
      if (!candidate?.user_id) return false;

      const {
        rows: [user],
      } = await client.query<UserRow>(
        `SELECT ${userFields} FROM auth_users WHERE id = $1 AND $2 = ANY(roles) FOR UPDATE`,
        [candidate.user_id, audience],
      );
      if (!user || (purpose === 'reset' && !user.password_hash)) return false;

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
      if (newPassword !== undefined) {
        await this.replacePassword(client, user.id, newPassword);
        return true;
      }
      return this.issue(
        client,
        user,
        audience,
        audience === 'user' || user.password_hash ? 'full' : 'setup',
      );
    });

    if (!result) denied();
    return result;
  }

  async login(audience: Audience, phone: string, password: string, ip: string) {
    await this.db.transaction(async (client) => {
      await this.limit(client, 'login:ip:' + ip, 900, 60);
      await this.limit(client, 'login:phone:' + phone, 900, 10);
    });

    const {
      rows: [candidate],
    } = await this.db
      .database()
      .query<UserRow>(
        `SELECT ${userFields} FROM auth_users WHERE (phone_number = $1 OR ($2 = 'admin' AND username = $1)) AND $2 = ANY(roles)`,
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
        `SELECT ${userFields} FROM auth_users WHERE id = $1 AND $2 = ANY(roles) FOR UPDATE`,
        [candidate.id, audience],
      );
      if (!user || user.password_hash !== candidate.password_hash) denied();
      return this.issue(client, user, audience, 'full');
    });
  }

  private async issue(
    client: PoolClient,
    user: UserRow,
    audience: Audience,
    scope: Scope,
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
      `INSERT INTO auth_sessions (id, user_id, audience, scope, expires_at)
       VALUES ($1, $2, $3, $4, now() + $5 * interval '1 second')`,
      [id, user.id, audience, scope, maxAge],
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
       WHERE s.id = $1 AND u.id = $2 AND s.audience = $3 AND s.scope = $4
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
  ) {
    const claims = await this.claims(audience, token);
    if (claims.scope !== 'setup') denied();

    return this.db.transaction(async (client) => {
      const {
        rows: [user],
      } = await client.query<UserRow>(
        `SELECT ${userFields} FROM auth_users WHERE id = $1 AND $2 = ANY(roles) FOR UPDATE`,
        [claims.sub, audience],
      );
      if (!user || user.password_hash !== null) denied();

      const session = await client.query(
        `SELECT id FROM auth_sessions WHERE id = $1 AND user_id = $2 AND audience = $3
         AND scope = 'setup' AND expires_at > clock_timestamp() FOR UPDATE`,
        [claims.jti, user.id, audience],
      );
      if (!session.rowCount) denied();
      await this.replacePassword(client, user.id, password);
      return this.issue(client, user, audience, 'full');
    });
  }

  private async replacePassword(
    client: PoolClient,
    userId: string,
    password: string,
  ) {
    const passwordHash = await hash(password, { type: argon2id });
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
