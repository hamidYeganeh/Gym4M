import { DocumentsService } from './service/documents.service.js';
import { UseInterceptors, UploadedFiles } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import {
  Body,
  Get,
  Patch,
  Post,
  Req,
  Param,
  ParseUUIDPipe,
  Header,
} from '@nestjs/common';
import type { SignedRequest } from '../auth/role.guard.js';
import type { ClubsService } from './service/clubs.service.js';
import type { SlotsService } from './service/slots.service.js';
import type { DiscoveryService } from './service/discovery.service.js';
export class ClubRoutes {
  constructor(
    private clubs: ClubsService,
    private slots: SlotsService,
    private discovery: DiscoveryService,
    private docs: DocumentsService,
    private admin: boolean,
  ) {}
  private actor(r: SignedRequest) {
    return { id: r.actor.id, admin: this.admin };
  }
  @Get() @Header('Cache-Control', 'no-store') list(@Req() r: SignedRequest) {
    return this.clubs.list(this.actor(r));
  }
  @Post('documents')
  @UseInterceptors(
    FilesInterceptor('file', 5, { limits: { fileSize: 10485760 } }),
  )
  upload(
    @Req() r: SignedRequest,
    @UploadedFiles() files: { buffer: Buffer }[],
  ) {
    return this.docs.upload(this.actor(r), files);
  }
  @Get('documents/:document')
  @Header('Cache-Control', 'private, no-store')
  document(
    @Req() r: SignedRequest,
    @Param('document', ParseUUIDPipe) id: string,
  ) {
    return this.docs.read(this.actor(r), id);
  }
  @Get('report') @Header('Cache-Control', 'no-store') report(
    @Req() r: SignedRequest,
  ) {
    return this.clubs.report(this.actor(r));
  }
  @Get('options') options(@Req() r: SignedRequest) {
    return this.clubs.options(this.actor(r));
  }
  @Get(':id') @Header('Cache-Control', 'no-store') detail(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.clubs.details(this.actor(r), id);
  }
  @Get(':id/images/:image') @Header('Cache-Control', 'private, no-store') image(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('image', ParseUUIDPipe) image: string,
  ) {
    return this.discovery.image(id, image, this.actor(r));
  }
  @Post() create(@Req() r: SignedRequest, @Body() b: unknown) {
    return this.clubs.save(this.actor(r), b);
  }
  @Patch(':id') edit(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() b: unknown,
  ) {
    return this.clubs.save(this.actor(r), b, id);
  }
  @Post(':id/status') status(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() b: unknown,
  ) {
    return this.clubs.change(this.actor(r), id, b);
  }
  @Post(':id/reception')
  reception(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    return this.slots.reception(this.actor(r), id, body);
  }
  @Post(':id/slots/plan') plan(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    return this.slots.plan(this.actor(r), id, body);
  }
  @Post(':id/slots') add(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() b: unknown,
  ) {
    return this.slots.create(this.actor(r), id, b);
  }
  @Post(':id/slots/:slot/cancel') cancel(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('slot', ParseUUIDPipe) slot: string,
  ) {
    return this.slots.cancel(this.actor(r), id, slot);
  }
}
