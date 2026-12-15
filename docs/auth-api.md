# Admin, business and account access

Use the website origin for browser requests. Send JSON and the header `X-Gym4Me-Auth: 1` on POST and PATCH requests. Sessions use separate HttpOnly JWT cookies for admin, business and user. API clients can also present a session JWT as a Bearer token. The backend checks the audience, database session, scope and current role.

## Website

- Admins use /admin/auth/sign-in with a username or verified mobile number and password. Provision the initial Argon2id password hash and optional lowercase username in auth_users. Admins can also sign in at /admin/auth/otp. Only an existing active admin can receive an admin sign-in code.
- Business owners use /business/auth/sign-in with a phone and password or /business/auth/otp for SMS. A first OTP login without a password opens /business/auth/set-password. Setup sessions cannot access the dashboard.
- Both portals have /auth/forgot-password and /auth/reset-password beneath their respective roots. Short paths such as /admin/forgot-password and /business/set-password redirect to the auth paths.
- The admin dashboard links to /admin/users/roles. Panel UI uses local components and the shared Ecme-style kit.

## Authentication endpoints

Use /api/v1/{domain}/auth as the prefix.

| Method and suffix     | Domains           | JSON fields                                                             |
| --------------------- | ----------------- | ----------------------------------------------------------------------- |
| POST /login           | admin, business   | phoneNumber and password. Admin can substitute username for phoneNumber |
| POST /otp             | all               | phoneNumber                                                             |
| POST /otp/confirm     | all               | challengeId and code                                                    |
| POST /set-password    | admin, business   | newPassword with a setup cookie                                         |
| POST /forgot-password | admin, business   | phoneNumber                                                             |
| POST /reset/verify    | admin, business   | challengeId and code. Returns a five-minute setup cookie |
| POST /reset-password  | admin, business   | challengeId, code and newPassword                                       |
| GET /session          | all               | Returns user and requiresPasswordSetup                                  |
| POST /logout          | all               | Revokes the session                                                     |

Challenges return 202 with challengeId. Provider rejection invalidates the code and returns 503. A 202 response does not guarantee delivery. Configure g4m-otp for sign-in and g4m-set-password for both reset templates. The panels use /reset/verify followed by /set-password, which revokes prior sessions and issues a new full session. Reset returns 204 and revokes existing sessions across all domains. The older /forgot-password/confirm endpoint remains supported.

## Role applications

Use account OTP with an existing user account. POST /api/v1/account/roles accepts this body.

```json
{
  "role": "business",
  "info": {
    "name": "Example Gym",
    "phoneNumber": "09123456789",
    "description": "Owner of Example Gym"
  }
}
```

The verified phone must match. A duplicate pending request or existing role returns 409. Rejected applicants may reapply. Coach applications use role coach.

Admins list requests with GET /api/v1/admin/users/roles?status=pending&page=1 and optionally filter by role. Pages contain up to 25 records. Append /{id} for details. PATCH that resource with `{"status":"accepted"}` or `{"status":"rejected","reason":"Please provide the gym name."}`. A competing decision returns 409. GET /api/v1/account/notifications returns the latest 100 inbox messages.

Set BUSINESS_SIGN_IN_URL and COACH_PROFILE_URL for approval messages. Set PUSH_WEBHOOK_URL to an HTTPS delivery service and PUSH_WEBHOOK_TOKEN to its Bearer credential. The worker POSTs id, userId and message with the decision ID as Idempotency-Key. The receiver resolves devices and should deduplicate retries. Kavenegar sends the SMS. Delivery is at least once. Inspect notification_deliveries for attempts, next_attempt and delivered_at. Failed deliveries retry independently.

Run `npm run test:roles -w backend` to exercise migrations, applications, decisions, retry and authentication with PGlite and stub providers.

## Setup

1. Apply [migrations 001–015](../apps/backend/migrations) in order on a fresh PostgreSQL database. Set `DATABASE_URL` in `apps/backend/.env`. Provision admins separately with a normalized phone number and an Argon2id password hash. Account OTP confirmation creates new users with the user role only.
2. Set independent `AUTH_JWT_SECRET` and `AUTH_OTP_SECRET` values of at least 32 bytes. Set `KAVENEGAR_API_KEY` and configure the [Kavenegar verification templates](kavenegar-fa.md).
3. Run `npm run dev` from the repository root. The frontend listens on port 5030 and forwards API traffic to the backend on port 5038. Set `AUTH_BACKEND_ORIGIN` before building to use a different backend origin. Use HTTPS for the browser origin in production. For local HTTP only, the backend accepts `AUTH_INSECURE_LOCAL_COOKIE=true`.
4. When a controlled reverse proxy forwards requests, set backend `AUTH_TRUST_PROXY` to the proxy addresses or CIDRs so IP throttling identifies clients. Keep the backend private and configure the proxy to sanitize forwarded headers.
5. Periodically prune expired sessions and challenges, and rate events older than one hour. Use `@RequireRole` on protected NestJS handlers. The website guard controls page navigation.

SMS codes expire after five minutes and allow five guesses per challenge. Passwords must have 12 to 128 characters. Setup sessions last five minutes and full sessions last one hour.
