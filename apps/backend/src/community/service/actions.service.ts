import { permissions, required } from './permissions.js';
import {
  Injectable,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/service/database.service.js';
import { parse } from '../../account/dto/account.dto.js';
import { admin, athlete, business, plan } from '../dto/community.dto.js';
import type { PoolClient } from 'pg';
import { payWallet } from './wallet.js';
async function change(c: PoolClient, sql: string, ...values: unknown[]) {
  const result = await c.query(sql, values);
  if (!result.rowCount) throw new ConflictException();
  return { affected: result.rowCount };
}
function openCase(
  c: PoolClient,
  id: string,
  portal: boolean,
  v: { kind: string; body: string },
) {
  return change(
    c,
    'INSERT INTO service_cases(author,business,kind,body) VALUES($1,$2,$3,$4)',
    id,
    portal,
    v.kind,
    v.body,
  );
}
@Injectable()
export class CommunityActions {
  constructor(private db: DatabaseService) {}
  private run(
    actor: string,
    action: string,
    fn: (c: PoolClient) => Promise<{ affected: number }>,
    caseId?: string,
  ) {
    return this.db.transaction(async (c) => {
      try {
        const result = await fn(c);
        await c.query(
          'INSERT INTO activity(actor,action,details) VALUES($1,$2,$3)',
          [
            actor,
            'services_' + action,
            caseId ? { ...result, caseId } : result,
          ],
        );
        return result;
      } catch (e) {
        if (
          ['23505', '23514', '23503'].includes(
            (e as { code: string }).code ?? '',
          )
        )
          throw new ConflictException();
        throw e;
      }
    });
  }
  account(user: string, input: unknown) {
    const v = parse(athlete, input);
    return this.run(user, v.action, async (c) => {
      if (v.action === 'ticket') return openCase(c, user, false, v);
      if (v.action === 'wallet') return payWallet(c, user, v.id);
      return change(
        c,
        `INSERT INTO club_reviews(club,author,stars,body,hidden)
SELECT $1,$2,$3,$4,true WHERE EXISTS(SELECT 1 FROM club_bookings b JOIN club_slots s ON s.id=b.slot WHERE b.user_id=$2 AND s.club=$1 AND b.admitted_at IS NOT NULL)
ON CONFLICT(club,author) DO UPDATE SET stars=excluded.stars,body=excluded.body,reply=NULL,hidden=true,status='pending',moderator=NULL,reviewed_at=NULL,created_at=now()`,
        v.club,
        user,
        v.stars,
        v.body,
      );
    });
  }
  coach(user: string, input: unknown) {
    const v = parse(plan, input);
    return this.run(user, 'plan', async (c) => {
      const result = await change(
        c,
        `INSERT INTO coaching_plans(club,coach,athlete,body)
SELECT $1,$2,$3,$4 WHERE EXISTS(SELECT 1 FROM current_bookings b JOIN club_slots s ON s.id=b.slot JOIN club_coaches m ON m.club=s.club AND m.coach=s.coach WHERE m.club=$1 AND m.coach=$2 AND b.user_id=$3 AND b.hold_until IS NULL AND NOT s.cancelled)`,
        v.club,
        user,
        v.member,
        v.body,
      );
      await c.query(
        "INSERT INTO club_alerts(user_id,message) VALUES($1,'برنامه جدید مربی در حساب شما ثبت شد.')",
        [v.member],
      );
      return result;
    });
  }
  business(user: string, input: unknown) {
    const v = parse(business, input);
    return this.run(user, v.action, async (c) => {
      if (v.action === 'ticket') return openCase(c, user, true, v);
      const id = v.club;
      if (
        !(
          await c.query(
            "SELECT id FROM clubs WHERE id=$1 AND owner=$2 AND status<>'trash' FOR UPDATE",
            [id, user],
          )
        ).rowCount
      )
        throw new ForbiddenException();
      switch (v.action) {
        case 'coach':
          return change(
            c,
            "INSERT INTO club_coaches SELECT $1,id FROM auth_users WHERE phone_number=$2 AND 'coach'=ANY(roles) AND NOT blocked AND deleted_at IS NULL",
            id,
            v.phone,
          );
        case 'remove':
          await c.query(
            'UPDATE club_slots SET coach=NULL WHERE club=$1 AND coach=$2 AND ends>now()',
            [id, v.id],
          );
          return change(
            c,
            'DELETE FROM club_coaches WHERE club=$1 AND coach=$2',
            id,
            v.id,
          );
        case 'assign':
          await c.query('SELECT id FROM auth_users WHERE id=$1 FOR UPDATE', [
            v.coach,
          ]);
          return change(
            c,
            `UPDATE club_slots s SET coach=$3 WHERE s.club=$1 AND s.id=$2 AND s.starts>now() AND NOT s.cancelled AND EXISTS(SELECT 1 FROM club_coaches m JOIN auth_users u ON u.id=m.coach WHERE m.club=$1 AND m.coach=$3 AND NOT u.blocked AND 'coach'=ANY(u.roles)) AND NOT EXISTS(SELECT 1 FROM club_slots t WHERE t.coach=$3 AND t.id<>s.id AND NOT t.cancelled AND t.starts<s.ends AND t.ends>s.starts)`,
            id,
            v.id,
            v.coach,
          );
        case 'pass':
          return change(
            c,
            "INSERT INTO club_memberships(club,member,label,expires,remaining) SELECT $1,id,$3,now()+make_interval(days=>$4),NULLIF($5,0) FROM auth_users WHERE phone_number=$2 AND 'user'=ANY(roles) AND NOT blocked AND deleted_at IS NULL",
            id,
            v.phone,
            v.label,
            v.days,
            v.count,
          );
        case 'offer':
          return change(
            c,
            'INSERT INTO club_promotions(club,code,percent,expires) VALUES($1,$2,$3,now()+make_interval(days=>$4))',
            id,
            v.code,
            v.percent,
            v.days,
          );
        case 'disable':
          return change(
            c,
            'UPDATE club_promotions SET active=false WHERE id=$1 AND club=$2',
            v.id,
            id,
          );
        case 'reply':
          return change(
            c,
            'UPDATE club_reviews SET reply=$3 WHERE club=$1 AND id=$2 AND NOT hidden',
            id,
            v.id,
            v.body,
          );
        case 'close':
          return change(
            c,
            "INSERT INTO club_closures SELECT $1,$2::date WHERE NOT EXISTS(SELECT 1 FROM club_slots WHERE club=$1 AND NOT cancelled AND (starts AT TIME ZONE 'Asia/Tehran')::date=$2)",
            id,
            v.day,
          );
        case 'open':
          return change(
            c,
            'DELETE FROM club_closures WHERE club=$1 AND day=$2',
            id,
            v.day,
          );
        case 'price':
          return change(
            c,
            `UPDATE club_slots s SET price=$4 WHERE club=$1 AND NOT cancelled AND starts>now() AND extract(hour FROM starts AT TIME ZONE 'Asia/Tehran')>=$2 AND extract(hour FROM starts AT TIME ZONE 'Asia/Tehran')<$3 AND NOT EXISTS(SELECT 1 FROM club_bookings WHERE slot=s.id)`,
            id,
            v.start,
            v.end,
            v.price,
          );
      }
    });
  }
  admin(user: string, input: unknown) {
    const v = parse(admin, input);
    return this.run(
      user,
      v.action,
      async (c) => {
        if (!(await permissions(c, user)).includes(required[v.action]))
          throw new ForbiddenException();
        switch (v.action) {
          case 'grant':
            return change(
              c,
              "INSERT INTO community_grants(staff,scopes) SELECT id,$2 FROM auth_users WHERE id=$1 AND 'admin'=ANY(roles) AND admin_profile IN ('admin','finance','support','content','moderator') AND NOT blocked ON CONFLICT(staff) DO UPDATE SET scopes=excluded.scopes",
              v.id,
              v.scopes,
            );
          case 'terms':
            return change(
              c,
              'INSERT INTO club_terms(club,commission,cutoff,contract) VALUES($1,$2,$3,$4) ON CONFLICT(club) DO UPDATE SET commission=$2,cutoff=$3,contract=$4,updated_at=now()',
              v.club,
              v.commission,
              v.cutoff,
              v.body,
            );
          case 'editOffer':
            return change(
              c,
              'UPDATE club_promotions SET code=$2,percent=$3,expires=$4,active=$5 WHERE id=$1 AND deleted_at IS NULL',
              v.id,
              v.code,
              v.percent,
              v.expires,
              v.active,
            );
          case 'deleteOffer':
            return change(
              c,
              'UPDATE club_promotions SET active=false,deleted_at=now() WHERE id=$1 AND deleted_at IS NULL',
              v.id,
            );
          case 'reviewStatus':
            return change(
              c,
              "UPDATE club_reviews SET status=$2,hidden=($2<>'approved'),moderator=$3,reviewed_at=now() WHERE id=$1",
              v.id,
              v.status,
              user,
            );
          case 'campaign':
            return change(
              c,
              'INSERT INTO club_promotions(code,percent,expires) VALUES($1,$2,now()+make_interval(days=>$3))',
              v.code,
              v.percent,
              v.days,
            );
          case 'disable':
            return change(
              c,
              'UPDATE club_promotions SET active=false WHERE id=$1',
              v.id,
            );
          case 'answer': {
            const r = await c.query(
              'UPDATE service_cases SET reply=$2,closed=true WHERE id=$1 AND NOT closed RETURNING author,business',
              [v.id, v.body],
            );
            if (!r.rowCount) throw new ConflictException();
            return change(
              c,
              'INSERT INTO club_alerts(user_id,business,message) VALUES($1,$2,$3)',
              r.rows[0].author,
              r.rows[0].business,
              'پاسخ پشتیبانی • ' + v.body,
            );
          }
          case 'moderate':
            return change(
              c,
              "UPDATE club_reviews SET hidden=$2,status=CASE WHEN $2 THEN 'rejected' ELSE 'approved' END,moderator=$3,reviewed_at=now() WHERE id=$1",
              v.id,
              v.hidden,
              user,
            );
          case 'publish':
            if (v.id)
              return change(
                c,
                'UPDATE service_banners SET title=$2,body=$3 WHERE id=$1 AND active',
                v.id,
                v.title,
                v.body,
              );
            return change(
              c,
              'INSERT INTO service_banners(title,body) VALUES($1,$2)',
              v.title,
              v.body,
            );
          case 'archive':
            return change(
              c,
              'UPDATE service_banners SET active=false WHERE id=$1',
              v.id,
            );
          case 'credit':
            return change(
              c,
              "INSERT INTO wallet_entries(owner,actor,amount,receipt) SELECT id,$1,$2,$3 FROM auth_users WHERE phone_number=$4 AND NOT blocked AND 'user'=ANY(roles) AND id<>$1",
              user,
              v.amount,
              v.receipt,
              v.phone,
            );
        }
      },
      v.action === 'answer' ? v.id : undefined,
    );
  }
}
