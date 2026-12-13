import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { Audience, Purpose } from '../dto/auth.dto.js';

@Injectable()
export class AuthSms {
  private readonly logger = new Logger(AuthSms.name);

  checkConfiguration() {
    const key = process.env.KAVENEGAR_API_KEY;
    if (!key || !/^[a-zA-Z0-9]+$/.test(key))
      throw new ServiceUnavailableException('SMS is unavailable.');
    return key;
  }

  async send(
    audience: Audience,
    purpose: Purpose,
    phone: string,
    code: string,
  ): Promise<boolean> {
    const key = this.checkConfiguration();

    const template =
      audience === 'admin'
        ? purpose === 'reset'
          ? (process.env.KAVENEGAR_ADMIN_RESET_TEMPLATE ?? 'GymAdminReset')
          : (process.env.KAVENEGAR_ADMIN_LOGIN_TEMPLATE ?? 'GymAdminLogin')
        : (process.env.KAVENEGAR_OTP_TEMPLATE ?? 'GymLogin');

    try {
      const response = await fetch(
        `https://api.kavenegar.com/v1/${key}/verify/lookup.json`,
        {
          method: 'POST',
          body: new URLSearchParams({
            receptor: '0' + phone.slice(3),
            token: code,
            template,
          }),
          redirect: 'error',
          signal: AbortSignal.timeout(5_000),
        },
      );
      const result = (await response.json()) as {
        return?: { status?: number };
      };
      if (response.ok && result.return?.status === 200) return true;
    } catch {
      // The provider URL contains credentials.
    }

    this.logger.warn('Kavenegar did not accept an authentication SMS.');
    return false;
  }
}
