import { Body, Header, HttpCode, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { checkWrite, sessionResponse, sessionCookie } from './routes.js';
import { challengeFrom, passwordFrom, type Input } from './dto/auth.dto.js';
import { Controller } from '@nestjs/common';
import { AuthService } from './service/auth.service.js';
import { PasswordRoutes } from './routes.js';
@Controller('api/v1/business/auth')
export class BusinessController extends PasswordRoutes {
  constructor(auth: AuthService) {
    super(auth, 'business');
  }
  @Post('otp')
  @HttpCode(202)
  @Header('Cache-Control', 'no-store')
  otp(@Body() input: Input, @Req() request: Request) {
    return this.start('sign-in', input, request);
  }

  @Post('otp/confirm')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async confirmOtp(
    @Body() input: Input,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const audience = this.role;
    checkWrite(request);
    const { id, code } = challengeFrom(
      input?.challengeId,
      input?.code ?? input?.otp,
    );
    const session = await this.auth.confirmSignIn(audience, id, code);
    return sessionResponse(audience, response, session);
  }

  @Post('set-password')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async setPassword(
    @Body() input: Input,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const audience = this.role;
    checkWrite(request);
    const password = passwordFrom(input?.newPassword ?? input?.password, true);
    const session = await this.auth.setPassword(
      audience,
      sessionCookie(request, audience),
      password,
    );
    return sessionResponse(audience, response, session);
  }
}
