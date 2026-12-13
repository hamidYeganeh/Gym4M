import { Controller } from '@nestjs/common';
import { AuthService } from './service/auth.service.js';
import { OtpRoutes } from './routes.js';
@Controller('api/v1/account/auth')
export class AccountController extends OtpRoutes {
  constructor(auth: AuthService) {
    super(auth, 'user');
  }
}
