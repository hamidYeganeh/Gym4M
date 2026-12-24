import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  NotFoundException,
  Query,
} from '@nestjs/common';
import type { Request } from 'express';
import { z } from 'zod';
import {
  RequireRole,
  UserPermission,
  type SignedRequest,
} from '../auth/role.guard.js';
import { checkWrite } from '../auth/routes.js';
import { phoneFrom } from '../auth/dto/auth.dto.js';
import { AuthService } from '../auth/service/auth.service.js';
import { DatabaseService } from '../database/service/database.service.js';
import { parse } from '../resources/dto/resource.dto.js';

const name = z.string().trim().min(2).max(120);
const application = z.strictObject({
  ownerName: name,
  businessName: name,
  city: name,
  phone: z.string().max(40),
  description: z.string().trim().max(2000),
});
@Controller('api/v1/business-applications')
export class BusinessApplicationsController {
  constructor(
    private readonly db: DatabaseService,
    private readonly auth: AuthService,
  ) {}
  @Post()
  async submit(@Req() req: Request, @Body() body: unknown) {
    checkWrite(req);
    const input = parse(application, body);
    const phone = phoneFrom(input.phone);
    return this.db.transaction(async (client) => {
      await this.auth.limit(
        client,
        'business-application:ip:' + req.ip,
        3600,
        15,
      );
      await this.auth.limit(
        client,
        'business-application:phone:' + phone,
        3600,
        3,
      );
      await client.query(
        'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',
        ['application:' + phone],
      );
      await client.query(
        `INSERT INTO business_applications(owner_name,business_name,phone,city,description)
      SELECT $1,$2,$3,$4,$5 WHERE NOT EXISTS (SELECT 1 FROM business_applications WHERE phone=$3 AND business_name=$2 AND reviewed_at IS NULL)`,
        [
          input.ownerName,
          input.businessName,
          phone,
          input.city,
          input.description,
        ],
      );
      return { received: true };
    });
  }
}
@Controller('api/v1/admin/business-applications')
@RequireRole('admin')
export class AdminBusinessApplicationsController {
  constructor(private readonly db: DatabaseService) {}
  @Get()
  @UserPermission('businesses')
  @Header('Cache-Control', 'no-store')
  async list(@Query('page') raw?: string) {
    const page = parse(
      z.coerce.number().int().min(1).max(100000).default(1),
      raw,
    );
    const result = await this.db.database().query(
      `SELECT id,owner_name AS "ownerName",business_name AS "businessName",phone,city,description,created_at AS "createdAt",reviewed_at AS "reviewedAt"
 FROM business_applications ORDER BY reviewed_at IS NOT NULL,created_at DESC,id LIMIT 26 OFFSET $1`,
      [(page - 1) * 25],
    );
    return {
      items: result.rows.slice(0, 25),
      hasMore: result.rows.length > 25,
    };
  }
  @Patch(':id')
  @UserPermission('businesses')
  async review(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: SignedRequest,
  ) {
    const result = await this.db
      .database()
      .query(
        `UPDATE business_applications SET reviewed_at=coalesce(reviewed_at,now()),reviewer=coalesce(reviewer,$2) WHERE id=$1 RETURNING id`,
        [id, req.actor.id],
      );
    if (!result.rowCount) throw new NotFoundException();
    return { id };
  }
}
