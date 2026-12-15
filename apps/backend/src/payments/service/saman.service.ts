import {
  Injectable,
  ServiceUnavailableException,
  BadGatewayException,
} from '@nestjs/common';
import { z } from 'zod';
function endpoint(key: string, bank = true) {
  const value = process.env[key];
  if (!value || !URL.canParse(value))
    throw new ServiceUnavailableException('BankTest configuration missing');
  const url = new URL(value);
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.hash ||
    (bank &&
      !(
        url.hostname === 'sandbox.banktest.ir' ||
        url.hostname.endsWith('.sandbox.banktest.ir')
      ))
  )
    throw new ServiceUnavailableException();
  return url;
}
async function post(url: URL, body: URLSearchParams | object) {
  try {
    const form = body instanceof URLSearchParams;
    const result = await fetch(url, {
      method: 'POST',
      body: form ? body : JSON.stringify(body),
      headers: form ? {} : { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
    });
    if (!result.ok) throw new Error();
    return await result.text();
  } catch {
    throw new BadGatewayException('BankTest unavailable');
  }
}
@Injectable()
export class SamanService {
  configuration() {
    const terminal = process.env.BANKTEST_TERMINAL_ID;
    if (!terminal || !/^\d{1,12}$/.test(terminal))
      throw new ServiceUnavailableException();
    return {
      terminal,
      token: endpoint('BANKTEST_TOKEN_URL'),
      pay: endpoint('BANKTEST_PAY_URL'),
      verify: endpoint('BANKTEST_VERIFY_URL'),
      callback: endpoint('BANKTEST_CALLBACK_URL', false),
    };
  }
  async token(order: string, amount: string) {
    const cfg = this.configuration();
    const text = (
      await post(
        cfg.token,
        new URLSearchParams({
          termid: cfg.terminal,
          resnum: order,
          totalamount: amount,
        }),
      )
    ).trim();
    const token = (
      text.match(/^([\s\S]*?)<string(?:\s[^>]*)?>([^<]+)<\/string>$/)?.[2] ??
      text
    ).trim();
    if (!/^[A-Za-z0-9+_=/.-]{10,512}$/.test(token) || token.startsWith('-'))
      throw new BadGatewayException();
    return token;
  }
  async verify(ref: string, order: string, amount: string) {
    const cfg = this.configuration();
    const raw = await post(cfg.verify, {
      RefNum: ref,
      TerminalNumber: Number(cfg.terminal),
    });
    let data: unknown;
    try {
      data = JSON.parse(raw);
    } catch {
      throw new BadGatewayException();
    }
    const value = z.union([z.string(), z.number()]).transform(String);
    const parsed = z
      .object({
        Success: z.literal(true),
        ResultCode: z.literal(0),
        TransactionDetail: z.object({
          ResNum: value,
          RefNum: z.string(),
          OriginalAmount: value,
          TerminalNumber: value,
        }),
      })
      .safeParse(data);
    if (!parsed.success) return false;
    const d = parsed.data.TransactionDetail;
    return (
      d.RefNum === ref &&
      d.ResNum === order &&
      d.OriginalAmount === amount &&
      d.TerminalNumber === cfg.terminal
    );
  }
}
