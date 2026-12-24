import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

const logger = new Logger('HTTP');
export function monitorRequest(
  req: Request,
  res: Response,
  next: NextFunction,
) {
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

import type { DatabaseService } from '../database/service/database.service.js';
import type { SignedRequest } from '../auth/role.guard.js';

export function auditWrites(db: DatabaseService) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (
      !/^\/api\/v1\/(admin|business)\/(resources|users|businesses|community|operations)\//.test(
        req.path,
      ) ||
      !['POST', 'PATCH', 'DELETE', 'PUT'].includes(req.method)
    )
      return next();
    const start = performance.now();
    res.once('finish', () => {
      const actor = (req as SignedRequest).actor?.id;
      if (!actor) return;
      const body = req.body ?? {};
      const payload: Record<string, unknown> = {};
      for (const field of [
        'version',
        'isActive',
        'percent',
        'days',
        'active',
        'hidden',
        'pageSize',
      ]) {
        if (['boolean', 'number'].includes(typeof body[field]))
          payload[field] = body[field];
      }
      if (Array.isArray(body.ids)) payload.count = body.ids.length;
      const details = {
        method: req.method,
        route: req.route?.path,
        durationMs: Math.round(performance.now() - start),
        payload,
        response: { status: res.statusCode },
        error:
          res.statusCode >= 400
            ? { status: res.statusCode, message: res.statusMessage }
            : undefined,
      };
      void db
        .database()
        .query('INSERT INTO activity(actor,action,details) VALUES($1,$2,$3)', [
          actor,
          res.statusCode >= 400 ? 'request_failed' : 'request_completed',
          details,
        ])
        .catch(() => logger.warn('Unable to record request outcome'));
    });
    next();
  };
}
