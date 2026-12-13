import { Controller } from '@nestjs/common';
import { AuthService } from './service/auth.service.js';
import { PasswordRoutes } from './routes.js';
@Controller('api/v1/admin/auth')
export class AdminController extends PasswordRoutes {
  constructor(auth: AuthService) {
    super(auth, 'admin');
  }
}
