import { BadRequestException } from '@nestjs/common';

export type Audience = 'admin' | 'business' | 'user';
export type Scope = 'full' | 'setup';
export type Purpose = 'sign-in' | 'reset';

export type Input = Record<string, unknown> | undefined;
export function identifier(input: Input) {
  const value = input?.username ?? input?.phoneNumber;
  if (
    typeof value === 'string' &&
    /^[a-zA-Z][a-zA-Z0-9._-]{2,63}$/.test(value.trim())
  )
    return value.trim().toLowerCase();
  return phoneFrom(value);
}

export function phoneFrom(value: unknown): string {
  if (typeof value !== 'string' || value.length > 40) {
    throw new BadRequestException('Enter an Iranian mobile number.');
  }
  const digits = value
    .trim()
    .replace(/[\u06f0-\u06f9\u0660-\u0669]/g, (digit) =>
      String(digit.charCodeAt(0) & 15),
    );
  const national = /^(?:\+98|0)?(9[0-9]{9})$/.exec(digits)?.[1];
  if (!national)
    throw new BadRequestException('Enter an Iranian mobile number.');
  return '+98' + national;
}

export function passwordFrom(value: unknown, isNew: boolean): string {
  if (
    typeof value !== 'string' ||
    value.length < (isNew ? 12 : 1) ||
    value.length > 128
  ) {
    throw new BadRequestException(
      isNew ? 'Use a password of 12 to 128 characters.' : 'Enter a password.',
    );
  }
  return value;
}

export function challengeFrom(id: unknown, code: unknown) {
  if (
    typeof id !== 'string' ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      id,
    ) ||
    typeof code !== 'string' ||
    !/^[0-9]{6}$/.test(code)
  ) {
    throw new BadRequestException(
      'Enter a valid verification code and challenge.',
    );
  }
  return { id: id.toLowerCase(), code };
}
