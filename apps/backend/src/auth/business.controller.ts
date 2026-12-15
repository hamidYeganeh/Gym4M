import { Controller } from '@nestjs/common';
import { AuthService } from './service/auth.service.js';
import { PasswordRoutes } from './routes.js';
@Controller('api/v1/business/auth')
export class BusinessController extends PasswordRoutes {
  constructor(auth: AuthService) {
    super(auth, 'business');
  }
}
