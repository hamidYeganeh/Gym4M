import { DocumentsService } from './service/documents.service.js';
import { Controller } from '@nestjs/common';
import { RequireRole } from '../auth/role.guard.js';
import { ClubsService } from './service/clubs.service.js';
import { SlotsService } from './service/slots.service.js';
import { DiscoveryService } from './service/discovery.service.js';
import { ClubRoutes } from './routes.js';
@Controller('api/v1/business/businesses')
@RequireRole('business')
export class BusinessController extends ClubRoutes {
  constructor(
    c: ClubsService,
    s: SlotsService,
    d: DiscoveryService,
    docs: DocumentsService,
  ) {
    super(c, s, d, docs, false);
  }
}
