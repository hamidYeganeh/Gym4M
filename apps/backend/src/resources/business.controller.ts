import { SheetService } from './service/sheet.service.js';
import { Controller } from '@nestjs/common';
import { RequireRole } from '../auth/role.guard.js';
import { ResourcesRoutes } from './routes.js';
import { ResourcesService } from './service/resources.service.js';
@Controller('api/v1/business/resources')
@RequireRole('business')
export class BusinessController extends ResourcesRoutes {
  constructor(service: ResourcesService, sheets: SheetService) {
    super(service, sheets, true);
  }
}
