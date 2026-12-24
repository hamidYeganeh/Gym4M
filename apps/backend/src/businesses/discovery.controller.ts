import {
  Controller,
  Body,
  Get,
  Post,
  Param,
  ParseUUIDPipe,
  Query,
  Req,
  Header,
} from '@nestjs/common';
import { RequireRole, type SignedRequest } from '../auth/role.guard.js';
import { DiscoveryService } from './service/discovery.service.js';
import { SlotsService } from './service/slots.service.js';
@Controller('api/v1/discovery')
export class DiscoveryController {
  constructor(
    private discovery: DiscoveryService,
    private slots: SlotsService,
  ) {}
  @Get('coach/:id') coach(@Param('id', ParseUUIDPipe) id: string) {
    return this.discovery.coach(id);
  }
  @Get('club') list(@Query() q: unknown) {
    return this.discovery.list(q);
  }
  @Get('club/:clubId') detail(@Param('clubId', ParseUUIDPipe) id: string) {
    return this.discovery.detail(id);
  }
  @Get('club/:clubId/images/:image') image(
    @Param('clubId', ParseUUIDPipe) id: string,
    @Param('image', ParseUUIDPipe) image: string,
  ) {
    return this.discovery.image(id, image);
  }
  @Get('club/:clubId/slots') @Header('Cache-Control', 'no-store') available(
    @Param('clubId', ParseUUIDPipe) id: string,
    @Query() q: unknown,
  ) {
    return this.discovery.slots(id, q);
  }
  @Post('club/:clubId/slots/:slot/bookings') @RequireRole('user') reserve(
    @Req() r: SignedRequest,
    @Param('clubId', ParseUUIDPipe) id: string,
    @Param('slot', ParseUUIDPipe) slot: string,
    @Body() body: unknown,
  ) {
    return this.slots.reserve(r.actor.id, id, slot, body);
  }
  @Get('workout/:plan')
  @RequireRole('user')
  @Header('Cache-Control', 'private, no-store')
  readWorkout(
    @Req() r: SignedRequest,
    @Param('plan', ParseUUIDPipe) plan: string,
  ) {
    return this.slots.workout(r.actor.id, plan);
  }
  @Post('workout/:plan')
  @RequireRole('user')
  saveWorkout(
    @Req() r: SignedRequest,
    @Param('plan', ParseUUIDPipe) plan: string,
    @Body() body: unknown,
  ) {
    return this.slots.workout(r.actor.id, plan, body ?? null);
  }
  @Get('bookings')
  @Header('Cache-Control', 'no-store')
  @RequireRole('user')
  mine(@Req() r: SignedRequest) {
    return this.slots.mine(r.actor.id);
  }
  @Post('bookings/:id/cancel') @RequireRole('user') release(
    @Req() r: SignedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.slots.release(r.actor.id, id);
  }
}
