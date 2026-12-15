import { Controller } from '@nestjs/common';
import { RequireRole } from '../auth/role.guard.js';
import { MediaRoutes } from './routes.js';
import { MediaService } from './service/media.service.js';
@Controller('api/v1/admin/media')
@RequireRole('admin')
export class AdminController extends MediaRoutes {
  constructor(service: MediaService) {
    super(service, false);
  }
}
