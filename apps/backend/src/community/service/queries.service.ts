import { visible } from '../../businesses/service/discovery.service.js';
import { permissions } from './permissions.js';
import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/service/database.service.js';
@Injectable()
export class CommunityQueries {
  constructor(private db: DatabaseService) {}
  private async rows(sql: string, ...v: unknown[]) {
    return (await this.db.database().query(sql, v)).rows;
  }
  async article(id: string) {
    const [post] = await this.rows(
      'SELECT id,title,body,created_at FROM service_banners WHERE active AND id=$1',
      id,
    );
    if (!post) throw new NotFoundException();
    return post;
  }
  async publicFeed(club?: string) {
    if (!club)
      return {
        banners: await this.rows(
          'SELECT id,title,body FROM service_banners WHERE active ORDER BY created_at DESC LIMIT 5',
        ),
      };
    if (
      !(
        await this.rows(
          `SELECT c.id FROM clubs c WHERE c.id=$1 AND ${visible}`,
          club,
        )
      ).length
    )
      return { reviews: [], cutoff: 0 };
    return {
      reviews: await this.rows(
        'SELECT id,stars,body,reply FROM club_reviews WHERE club=$1 AND NOT hidden ORDER BY created_at DESC LIMIT 100',
        club,
      ),
      cutoff:
        (
          await this.rows('SELECT cutoff FROM club_terms WHERE club=$1', club)
        )[0]?.cutoff ?? 0,
    };
  }
  private cases(id: string, b: boolean) {
    return this.rows(
      'SELECT id,created_at,kind,body,reply,closed FROM service_cases WHERE author=$1 AND business=$2 ORDER BY created_at DESC',
      id,
      b,
    );
  }
  async account(user: string) {
    return {
      cases: await this.cases(user, false),
      passes: await this.rows(
        "SELECT m.*,c.profile->>'name' AS name FROM club_memberships m JOIN clubs c ON c.id=m.club WHERE member=$1 AND expires>now() AND (remaining IS NULL OR remaining>0) ORDER BY expires",
        user,
      ),
      plans: await this.rows(
        "SELECT p.id,p.body,concat_ws(' ',u.firstname,u.lastname) AS name,p.created_at FROM coaching_plans p JOIN auth_users u ON u.id=p.coach WHERE athlete=$1 ORDER BY created_at DESC",
        user,
      ),
      wallet: await this.rows(
        'SELECT id,amount,created_at FROM wallet_entries WHERE owner=$1 ORDER BY created_at DESC',
        user,
      ),
      orders: await this.rows(
        "SELECT p.order_id::text AS id,p.amount::text AS amount,bs.payment AS state,p.reference,p.channel,p.updated_at,c.profile->>'name' AS name,s.starts FROM saman_payments p JOIN club_bookings b ON p.booking=b.id JOIN booking_status bs ON bs.id=b.id JOIN club_slots s ON s.id=b.slot JOIN clubs c ON c.id=s.club WHERE b.user_id=$1 ORDER BY p.updated_at DESC",
        user,
      ),
    };
  }
  async coach(user: string) {
    return {
      clubs: await this.rows(
        "SELECT c.id,c.profile->>'name' AS name FROM club_coaches m JOIN clubs c ON c.id=m.club WHERE m.coach=$1",
        user,
      ),
      slots: await this.rows(
        "SELECT s.id,s.club,s.starts,s.ends,s.capacity,c.profile->>'name' AS name,(SELECT count(*) FROM current_bookings b WHERE b.slot=s.id)::int AS booked FROM club_slots s JOIN clubs c ON c.id=s.club JOIN club_coaches m ON m.club=s.club AND m.coach=s.coach WHERE s.coach=$1 AND NOT s.cancelled AND s.ends>now() ORDER BY s.starts",
        user,
      ),
      members: await this.rows(
        "SELECT DISTINCT s.club,u.id,concat_ws(' ',u.firstname,u.lastname) AS name FROM current_bookings b JOIN club_slots s ON s.id=b.slot JOIN club_coaches m ON m.club=s.club AND m.coach=s.coach JOIN auth_users u ON u.id=b.user_id WHERE m.coach=$1 AND b.hold_until IS NULL AND NOT s.cancelled AND NOT u.blocked",
        user,
      ),
      plans: await this.rows(
        "SELECT p.id,p.body,concat_ws(' ',u.firstname,u.lastname) AS name,p.created_at FROM coaching_plans p JOIN club_coaches m ON m.club=p.club AND m.coach=p.coach JOIN auth_users u ON u.id=p.athlete WHERE p.coach=$1 ORDER BY created_at DESC",
        user,
      ),
    };
  }
  async business(user: string, club?: string) {
    const clubs = await this.rows(
      "SELECT id,profile->>'name' AS name FROM clubs WHERE owner=$1 AND status<>'trash' ORDER BY name",
      user,
    );
    const id = club ?? clubs[0]?.id;
    const base = { clubs, cases: await this.cases(user, true) };
    if (!id) return base;
    if (!clubs.some((x) => x.id === id)) throw new ForbiddenException();
    return {
      ...base,
      members: await this.rows(
        "SELECT u.id,concat_ws(' ',u.firstname,u.lastname) AS name,count(b.admitted_at)::int AS visits,max(b.admitted_at) AS last FROM auth_users u LEFT JOIN club_bookings b ON b.user_id=u.id AND NOT b.cancelled AND b.slot IN(SELECT id FROM club_slots WHERE club=$1) WHERE b.hold_until IS NULL AND (b.id IS NOT NULL OR EXISTS(SELECT 1 FROM club_memberships m WHERE m.member=u.id AND m.club=$1)) GROUP BY u.id ORDER BY visits DESC",
        id,
      ),
      passes: await this.rows(
        "SELECT m.*,concat_ws(' ',u.firstname,u.lastname) AS name FROM club_memberships m JOIN auth_users u ON m.member=u.id WHERE m.club=$1 ORDER BY expires DESC",
        id,
      ),
      coaches: await this.rows(
        "SELECT u.id,concat_ws(' ',u.firstname,u.lastname) AS name FROM club_coaches m JOIN auth_users u ON u.id=m.coach WHERE m.club=$1",
        id,
      ),
      slots: await this.rows(
        'SELECT id,starts,ends,coach,price FROM club_slots WHERE club=$1 AND NOT cancelled AND starts>now() ORDER BY starts',
        id,
      ),
      terms: await this.rows('SELECT * FROM club_terms WHERE club=$1', id),
      offers: await this.rows(
        'SELECT * FROM club_promotions WHERE club=$1 AND active AND expires>now()',
        id,
      ),
      closures: await this.rows(
        'SELECT day::text FROM club_closures WHERE club=$1 ORDER BY day',
        id,
      ),
      reviews: await this.rows(
        'SELECT id,created_at,body,stars,reply FROM club_reviews WHERE club=$1 AND NOT hidden ORDER BY created_at DESC',
        id,
      ),
    };
  }
  async admin(actor: string) {
    const allowed = await permissions(this.db.database(), actor);
    const can = (s: string) => allowed.includes(s);
    return {
      allowed,
      staff: can('access')
        ? await this.rows(
            "SELECT id,concat_ws(' ',firstname,lastname) AS name,admin_profile AS profile,scopes FROM auth_users LEFT JOIN community_grants ON staff=id WHERE 'admin'=ANY(roles) AND admin_profile IN ('admin','finance','support','content','moderator') AND NOT blocked AND deleted_at IS NULL",
          )
        : [],

      clubs:
        !can('terms') && !can('discount')
          ? []
          : await this.rows(
              "SELECT id,profile->>'name' AS name FROM clubs WHERE status<>'trash' ORDER BY name",
            ),
      cases: !can('tickets')
        ? []
        : await this.rows(
            "SELECT s.*,a.answered,a.responder,concat_ws(' ',u.firstname,u.lastname) AS name FROM service_cases s JOIN auth_users u ON u.id=s.author LEFT JOIN LATERAL (SELECT h.created_at answered,concat_ws(' ',p.firstname,p.lastname) responder FROM activity h JOIN auth_users p ON p.id=h.actor WHERE h.action='services_answer' AND h.details->>'caseId'=s.id::text ORDER BY h.created_at DESC LIMIT 1) a ON true ORDER BY closed,created_at DESC",
          ),
      reviews: !can('reviews')
        ? []
        : await this.rows(
            "SELECT r.*,c.profile->>'name' AS name,concat_ws(' ',u.firstname,u.lastname) AS author_name,concat_ws(' ',m.firstname,m.lastname) AS reviewer FROM club_reviews r JOIN clubs c ON c.id=r.club JOIN auth_users u ON u.id=r.author LEFT JOIN auth_users m ON m.id=r.moderator ORDER BY (r.status='pending') DESC,r.created_at DESC",
          ),
      terms: !can('terms')
        ? []
        : await this.rows(
            "SELECT t.*,c.profile->>'name' AS name FROM club_terms t JOIN clubs c ON c.id=t.club",
          ),
      credits: !can('credit')
        ? []
        : await this.rows(
            "SELECT w.id,w.amount,w.receipt,w.created_at,concat_ws(' ',u.firstname,u.lastname) AS name FROM wallet_entries w JOIN auth_users u ON u.id=w.owner WHERE w.actor IS NOT NULL AND w.receipt IS NOT NULL ORDER BY w.created_at DESC",
          ),
      offers: !can('discount')
        ? []
        : await this.rows(
            `WITH valid AS (SELECT s.club,b.promotion FROM club_bookings b JOIN booking_status v ON b.id=v.id JOIN club_slots s ON s.id=b.slot WHERE NOT v.cancelled AND v.payment IN ('paid','settled','free','legacy')),
usage_counts AS (SELECT promotion,count(*)::int uses FROM valid WHERE promotion IS NOT NULL GROUP BY promotion),
club_counts AS (SELECT club,count(*)::int total FROM valid GROUP BY club)
SELECT p.*,coalesce(u.uses,0) uses,CASE WHEN p.club IS NULL THEN (SELECT count(*)::int FROM valid) ELSE coalesce(t.total,0) END total,c.profile->>'name' club_name FROM club_promotions p LEFT JOIN usage_counts u ON p.id=u.promotion LEFT JOIN club_counts t ON p.club=t.club LEFT JOIN clubs c ON p.club=c.id WHERE p.deleted_at IS NULL ORDER BY p.expires DESC`,
          ),
      banners: await this.rows(
        'SELECT id,title,body FROM service_banners WHERE active ORDER BY created_at DESC',
      ),
      metrics: await this.rows(
        'SELECT count(*)::int AS total,count(*) FILTER(WHERE admitted_at IS NOT NULL)::int AS visits,count(*) FILTER(WHERE cancelled)::int AS cancelled,count(DISTINCT user_id)::int AS customers FROM club_bookings',
      ),
    };
  }
}
