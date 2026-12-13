# Admin and business authentication

The NestJS backend implements password sign-in, SMS sign-in, first password setup, password recovery, session checks, and sign-out for the admin and business roles. The website forwards the auth API paths to NestJS when `AUTH_BACKEND_ORIGIN` is configured.

## Page paths

| Page               | Admin                                  | Business                                  |
| ------------------ | -------------------------------------- | ----------------------------------------- |
| Sign in            | `/admin/auth/sign-in`                  | `/business/auth/sign-in`                  |
| Set first password | `/admin/auth/set-password`             | `/business/auth/set-password`             |
| Forgot password    | `/admin/auth/forgot-password`          | `/business/auth/forgot-password`          |
| Protected area     | `/admin` and its protected descendants | `/business` and its protected descendants |

The website proxy checks the role-specific backend session before allowing protected requests. It sends anonymous visitors to sign-in, visitors with setup sessions to set-password, and signed-in visitors opening an auth page to their role's root. Both sets of auth pages live in `apps/website`. Admin sign-in opens the Ecme dashboard. Business sign-in opens its protected landing page. Both support sign-out. Role applications and reviews remain tracked in the [business PRD](business-auth-prd.md).

## API

Replace `{role}` with `admin` or `business` in `/api/v1/{role}/auth`. Send JSON and the `X-Gym4Me-Auth: 1` header for every POST. Use the same origin as the website so the browser sends its HttpOnly cookie.

| Method and suffix               | Request                                 | Success                                                 |
| ------------------------------- | --------------------------------------- | ------------------------------------------------------- |
| `POST /otp`                     | `phoneNumber`                           | `202` and `challengeId`                                 |
| `POST /otp/confirm`             | `challengeId`, `code`                   | `200`, session cookie and setup state                   |
| `POST /login`                   | `phoneNumber`, `password`               | `200`, full session cookie and profile                  |
| `POST /set-password`            | `newPassword` plus a setup-only session | `200`, full session cookie and profile                  |
| `POST /forgot-password`         | `phoneNumber`                           | `202` and `challengeId`                                 |
| `POST /forgot-password/confirm` | `challengeId`, `code`, `newPassword`    | `204`, with previous sessions revoked across both roles |
| `GET /session`                  | Role-specific session cookie            | `200`, profile and `requiresPasswordSetup`              |
| `POST /logout`                  | Role-specific session cookie            | `204`, cookie cleared and session revoked               |

Business clients may use the PRD aliases `otp` and `password` for the verification code and first password. The business session response also exposes `needsPasswordSetup`. Treat `401` as signed out or invalid credentials, `429` as throttled, and `503` as unavailable.

## Setup

1. Apply [001-auth.sql](../apps/backend/migrations/001-auth.sql) to the PostgreSQL database and set `DATABASE_URL` for the backend. Provision each profile through a controlled database process with a normalized Iranian mobile number and the required role. Leave `password_hash` null for SMS-based first sign-in.
2. Set independent `AUTH_JWT_SECRET` and `AUTH_OTP_SECRET` values of at least 32 bytes. Set `KAVENEGAR_API_KEY` and configure the [Kavenegar verification templates](kavenegar-fa.md).
3. Start the website with `AUTH_BACKEND_ORIGIN` set to the NestJS origin, for example `http://127.0.0.1:3000`. If NestJS uses port 3000, run `npm run dev -w website -- --port 3001`. Use HTTPS for the browser origin in production. For local HTTP only, the backend accepts `AUTH_INSECURE_LOCAL_COOKIE=true`.
4. When a controlled reverse proxy forwards requests, set backend `AUTH_TRUST_PROXY` to the proxy addresses or CIDRs so IP throttling identifies clients. Keep the backend private and configure the proxy to sanitize forwarded headers.
5. Periodically prune expired sessions and challenges, and rate events older than one hour. Protected NestJS handlers can use `AuthService.authenticate` with the required role and the `full` scope. The website guard controls page navigation.

SMS codes expire after five minutes and allow five guesses per challenge. Passwords must have 12 to 128 characters. Setup sessions last five minutes and full sessions last one hour.
