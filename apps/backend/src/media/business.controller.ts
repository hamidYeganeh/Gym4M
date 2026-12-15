import { Controller } from '@nestjs/common';
import { RequireRole } from '../auth/role.guard.js';
import { MediaRoutes } from './routes.js';
import { MediaService } from './service/media.service.js';
@Controller('api/v1/business/media')
@RequireRole('business')
export class BusinessController extends MediaRoutes {
  constructor(service: MediaService) {
    super(service, true);
  }
}
