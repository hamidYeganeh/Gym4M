import { UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { SheetService } from './service/sheet.service.js';
import { z } from 'zod';
import {
  Get,
  Post,
  Patch,
  Delete,
  Req,
  Param,
  Body,
  Query,
  NotFoundException,
} from '@nestjs/common';
import type { SignedRequest } from '../auth/role.guard.js';
import { ResourcesService } from './service/resources.service.js';
import { kinds, parse, uuid } from './dto/resource.dto.js';
export class ResourcesRoutes {
  constructor(
    private service: ResourcesService,
    private sheets: SheetService,
    private business: boolean,
  ) {}
  private scope(
    r: SignedRequest,
    kind = r.params.domain + '/' + r.params.feature,
  ) {
    if (!kinds.has(kind) || (this.business && kind.endsWith("-documents"))) throw new NotFoundException();
    return {
      kind,
      actor: r.actor.id,
      owner: this.business ? r.actor.id : null,
    };
  }
  @Get(':domain/:feature') list(@Req() r: SignedRequest, @Query() q: object) {
    return this.service.list(this.scope(r), q);
  }
  @Get(':domain/:feature/options') options(
    @Req() r: SignedRequest,
    @Query() q: object,
  ) {
    return this.service.list(this.scope(r), {
      ...q,
      isActive: 'true',
      trash: 'false',
    });
  }
  @Get(':domain/:feature/export') export(@Req() r: SignedRequest) {
    return this.sheets.export(this.scope(r));
  }
  @Post('seed-all') seedAll(@Req() r: SignedRequest) {
    return this.service.seed(this.scope(r, 'locations/province'), true);
  }
  @Post(':domain/:feature/seed') seed(@Req() r: SignedRequest) {
    return this.service.seed(this.scope(r));
  }
  @Post(':domain/:feature/import')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 1048576 } }))
  importSheet(@Req() r: SignedRequest, @UploadedFile() f: { buffer: Buffer }) {
    return this.sheets.import(this.scope(r), f);
  }
  @Get(':domain/:feature/:id') one(
    @Req() r: SignedRequest,
    @Param('id') id: string,
  ) {
    return this.service.detail(this.scope(r), parse(uuid, id));
  }
  @Get(':domain/:feature/:id/:sub') related(
    @Req() r: SignedRequest,
    @Param('id') id: string,
    @Param('sub') sub: string,
    @Query() q: object,
  ) {
    const s = this.scope(r);
    parse(uuid, id);
    if (sub === 'history' || sub === 'dependencies')
      return this.service.detail(s, id, sub);
    const child: Record<string, string> = {
      'locations/province/cities': 'locations/city',
      'locations/city/districts': 'locations/districts',
      'locations/districts/neighborhoods': 'locations/neighborhoods',
    };
    return this.service.list(this.scope(r, child[s.kind + '/' + sub] ?? ''), {
      ...q,
      parentId: id,
    });
  }
  @Post(':domain/:feature') create(
    @Req() r: SignedRequest,
    @Body() b: unknown,
  ) {
    return this.service.write(this.scope(r), 'create', undefined, b);
  }
  @Post(':domain/:feature/bulk') bulk(
    @Req() r: SignedRequest,
    @Body() b: unknown,
  ) {
    const { ids, action } = parse(
      z.object({
        ids: z.array(uuid).min(1).max(200),
        action: z.enum(['activate', 'deactivate', 'restore', 'delete']),
      }),
      b,
    );
    return this.service.batch(this.scope(r), action, ids);
  }
  @Patch(':domain/:feature/reorder') reorder(
    @Req() r: SignedRequest,
    @Body() b: unknown,
  ) {
    return this.service.batch(
      this.scope(r),
      'update',
      parse(z.object({ ids: z.array(uuid).min(1).max(200) }), b).ids,
    );
  }
  @Patch(':domain/:feature/:id') update(
    @Req() r: SignedRequest,
    @Param('id') id: string,
    @Body() b: unknown,
  ) {
    return this.service.write(this.scope(r), 'update', parse(uuid, id), b);
  }
  @Patch(':domain/:feature/:id/activate') activate(
    @Req() r: SignedRequest,
    @Param('id') id: string,
  ) {
    return this.service.write(this.scope(r), 'activate', parse(uuid, id));
  }
  @Patch(':domain/:feature/:id/deactivate') deactivate(
    @Req() r: SignedRequest,
    @Param('id') id: string,
  ) {
    return this.service.write(this.scope(r), 'deactivate', parse(uuid, id));
  }
  @Post(':domain/:feature/:id/restore') restore(
    @Req() r: SignedRequest,
    @Param('id') id: string,
  ) {
    return this.service.write(this.scope(r), 'restore', parse(uuid, id));
  }
  @Delete(':domain/:feature/:id') remove(
    @Req() r: SignedRequest,
    @Param('id') id: string,
  ) {
    return this.service.write(this.scope(r), 'delete', parse(uuid, id));
  }
  @Delete(':domain/:feature/:id/hard-delete') purge(
    @Req() r: SignedRequest,
    @Param('id') id: string,
  ) {
    return this.service.write(this.scope(r), 'hard-delete', parse(uuid, id));
  }
}
