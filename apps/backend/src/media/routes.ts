import {
  Get,
  Post,
  Patch,
  Delete,
  Req,
  Param,
  Body,
  Query,
  UseInterceptors,
  UploadedFiles,
  Header,
  ParseUUIDPipe,
  StreamableFile,
  BadRequestException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import type { SignedRequest } from '../auth/role.guard.js';
import { MediaService, type Upload } from './service/media.service.js';
export class MediaRoutes {
  constructor(
    private service: MediaService,
    private business: boolean,
  ) {}
  private owner(r: SignedRequest) {
    return this.business ? r.actor.id : null;
  }
  @Get() list(@Req() r: SignedRequest, @Query('trash') trash: string) {
    return this.service.list(this.owner(r), trash === 'true');
  }
  @Post(['upload', 'upload-multiple'])
  @UseInterceptors(
    FilesInterceptor('file', 5, { limits: { fileSize: 10485760 } }),
  )
  async upload(@Req() r: SignedRequest, @UploadedFiles() files: Upload[]) {
    const single = r.path.endsWith('/upload');
    if (!files?.length || (single && files.length !== 1))
      throw new BadRequestException();
    const result = [];
    for (const file of files)
      result.push(await this.service.save(this.owner(r), file));
    return single ? result[0] : result;
  }
  @Get(':id') detail(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.get(this.owner(r), id);
  }
  @Get(':id/signed-url')
  @Header('Cache-Control', 'no-store')
  signed(@Req() r: SignedRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.service.signed(this.owner(r), id);
  }
  @Get(':id/usage') usage(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.usage(this.owner(r), id);
  }
  @Get([':id/download', ':id/preview'])
  @Header('Cache-Control', 'private, no-store')
  async download(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const preview = r.path.endsWith('/preview');
    const file = await this.service.load(this.owner(r), id, preview);
    return new StreamableFile(file.bytes, {
      type: file.type,
      disposition: preview
        ? 'inline'
        : 'attachment; filename="image.' + file.type.split('/')[1] + '"',
    });
  }
  @Patch(':id') edit(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() b: unknown,
  ) {
    return this.service.change(this.owner(r), id, 'edit', b);
  }
  @Post(':id/restore') restore(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.change(this.owner(r), id, 'restore');
  }
  @Delete(':id') remove(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.change(this.owner(r), id, 'delete');
  }
  @Delete(':id/hard-delete') purge(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.change(this.owner(r), id, 'purge');
  }
}
