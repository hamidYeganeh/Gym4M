import {
  Body,
  ForbiddenException,
  Get,
  Header,
  HttpCode,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  identifier,
  type Input,
  challengeFrom,
  passwordFrom,
  phoneFrom,
  type Audience,
  type Purpose,
} from './dto/auth.dto.js';
import { AuthService } from './service/auth.service.js';

type Issued = Awaited<ReturnType<AuthService['login']>>;

const cookieName = (audience: Audience) => `gym4me_${audience}_session`;
const cookieOptions = () => ({
  httpOnly: true,
  secure:
    process.env.AUTH_INSECURE_LOCAL_COOKIE !== 'true' ||
    process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
});

export function sessionCookie(request: Request, audience: Audience) {
  if (request.headers.authorization)
    return /^Bearer (\S+)$/i.exec(request.headers.authorization)?.[1];
  const name = cookieName(audience) + '=';
  return request.headers.cookie
    ?.split(';')
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(name))
    ?.slice(name.length);
}

export function checkWrite(request: Request) {
  // Cross-origin browser requests cannot set this header without a CORS preflight.
  if (
    request.get('x-gym4me-auth') !== '1' ||
    request.get('sec-fetch-site') === 'cross-site'
  ) {
    throw new ForbiddenException();
  }
}

export function sessionResponse(
  audience: Audience,
  response: Response,
  session: Issued,
) {
  const { token, maxAge, ...body } = session;
  response.cookie(cookieName(audience), token, {
    ...cookieOptions(),
    maxAge: maxAge * 1000,
  });
  return publicSession(audience, body);
}

function publicSession(
  audience: Audience,
  body: Omit<Issued, 'token' | 'maxAge'>,
) {
  return audience === 'business'
    ? { ...body, needsPasswordSetup: body.requiresPasswordSetup }
    : body;
}

export abstract class SessionRoutes {
  constructor(
    protected readonly auth: AuthService,
    protected readonly role: Audience,
  ) {}
  protected start(purpose: Purpose, input: Input, request: Request) {
    const audience = this.role;
    checkWrite(request);
    return this.auth.start(
      audience,
      purpose,
      phoneFrom(input?.phoneNumber),
      request.ip ?? '',
    );
  }

  @Get('session')
  @Header('Cache-Control', 'no-store')
  async session(@Req() request: Request) {
    const audience = this.role;
    return publicSession(
      audience,
      await this.auth.authenticate(audience, sessionCookie(request, audience)),
    );
  }

  @Post('logout')
  @HttpCode(204)
  @Header('Cache-Control', 'no-store')
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const audience = this.role;
    checkWrite(request);
    await this.auth.logout(audience, sessionCookie(request, audience));
    response.clearCookie(cookieName(audience), cookieOptions());
  }
}
export abstract class OtpRoutes extends SessionRoutes {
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
    const session = await this.auth.confirmSignIn(
      audience,
      id,
      code,
      request.get('user-agent'),
    );
    return sessionResponse(audience, response, session);
  }
}
export abstract class PasswordRoutes extends OtpRoutes {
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
      request.get('user-agent'),
    );
    return sessionResponse(audience, response, session);
  }

  @Post('reset/verify')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async verifyReset(
    @Body() input: Input,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    checkWrite(request);
    const { id, code } = challengeFrom(input?.challengeId, input?.code);
    const session = await this.auth.verifyReset(
      this.role,
      id,
      code,
      request.get('user-agent'),
    );
    return sessionResponse(this.role, response, session);
  }

  @Post('forgot-password')
  @HttpCode(202)
  @Header('Cache-Control', 'no-store')
  forgotPassword(@Body() input: Input, @Req() request: Request) {
    return this.start('reset', input, request);
  }

  @Post('login')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async login(
    @Body() input: Input,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const audience = this.role;
    checkWrite(request);
    const session = await this.auth.login(
      audience,
      audience === 'admin' ? identifier(input) : phoneFrom(input?.phoneNumber),
      passwordFrom(input?.password, false),
      request.ip ?? '',
      request.get('user-agent'),
    );
    return sessionResponse(audience, response, session);
  }

  @Post(['reset-password', 'forgot-password/confirm'])
  @HttpCode(204)
  @Header('Cache-Control', 'no-store')
  async confirmReset(@Body() input: Input, @Req() request: Request) {
    const audience = this.role;
    checkWrite(request);
    const { id, code } = challengeFrom(
      input?.challengeId,
      input?.code ?? input?.otp,
    );
    await this.auth.confirmReset(
      audience,
      id,
      code,
      passwordFrom(input?.newPassword, true),
    );
  }
}
