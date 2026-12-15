import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

const logger = new Logger('HTTP');
export function monitorRequest(req: Request, res: Response, next: NextFunction) {
  const started = performance.now();
  res.once('finish', () => {
    const durationMs = Math.round(performance.now() - started);
    if (res.statusCode < 500 && durationMs < 1500) return;
    // Use the route template only. Callback keys and account IDs stay out of logs.
    const event = {
      method: req.method,
      route: req.route?.path ?? 'unmatched',
      status: res.statusCode,
      durationMs,
    };
    if (res.statusCode >= 500) logger.error(event);
    else logger.warn(event);
  });
  next();
}
