# Admin authentication PRD

## Objective

Give provisioned Gym4Me admins three ways to complete account access in the admin app. They can sign in with an Iranian mobile number and password, use an SMS code to sign in and set their first password, or reset an existing password using an SMS code.

The backend will implement the API in `apps/backend` using NestJS, PostgreSQL migrations, and JWT authentication. `apps/admin` will replace its demo authentication with these endpoints and the existing auth layout. This release covers the admin app. The user schema supports all four app roles.

## User data and access

- Normalize phone input on the server before any lookup, write, or phone-based rate limit. `09383729627` and `9383729627` both become `+989383729627`. Accept the canonical form too, validate the Iranian mobile shape, and enforce uniqueness in PostgreSQL.
- Every user has an `id`, `phoneNumber`, `firstname`, `lastname`, `birthdate`, and `roles`. The `roles` array supports `user`, `admin`, `business`, and `coach`. A user can hold multiple roles. Admin authentication and protected admin operations require `admin`.
- Store `birthdate` as a PostgreSQL `DATE` and serialize it as an ISO 8601 `YYYY-MM-DD` string without timezone conversion. Serialize API timestamps as UTC ISO 8601 strings. JWT time claims use the standard NumericDate representation.
- Store a nullable password hash using Argon2id. A null hash means the user needs first-time password setup. Provision admins and their profile fields through a controlled operational process. Public auth endpoints cannot create accounts or assign roles.

## Admin pages

| Page                          | Experience                                                                                                                                                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/admin/auth/sign-in`         | Offer phone and password or phone and SMS code. Keep code entry and resend on the same page. After OTP verification, send admins without a password to `/admin/auth/set-password` and other admins to the dashboard or a validated in-app destination. |
| `/admin/auth/forgot-password` | Collect the phone number, then collect the SMS code, new password, and password confirmation on the same page. On success, return to sign-in with a confirmation message.                                                                              |
| `/admin/auth/set-password`    | Require a verified, setup-only session. Collect and confirm the first password, then start a full admin session and continue to the dashboard or a validated in-app destination. Redirect visitors without a valid setup session to sign-in.           |

Show validation, loading, resend cooldown, expired-code, and retry states. Update route guards and links to the new paths. Disable demo sign-in and public sign-up in the production admin entry points.

## API contract

All six endpoints use `POST` under `/api/v1/admin/auth`. Password confirmation is a client-side input check. The backend validates the submitted password independently.

| Endpoint                   | JSON request                         | Successful outcome                                                                                                                                        |
| -------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/otp`                     | `phoneNumber`                        | `202` with an opaque `challengeId`. Send a sign-in code to an eligible admin.                                                                             |
| `/otp/confirm`             | `challengeId`, `code`                | `200` with `requiresPasswordSetup` and a session cookie. The flag determines whether the session permits password setup only or grants full admin access. |
| `/login`                   | `phoneNumber`, `password`            | `200` with a full admin session cookie after verifying the password and current role.                                                                     |
| `/set-password`            | `newPassword`                        | `200` with a full admin session cookie after atomically setting the first password. Requires a valid setup-only session and a null password hash.         |
| `/forgot-password`         | `phoneNumber`                        | `202` with an opaque `challengeId`. Send a reset code to an eligible admin with an existing password.                                                     |
| `/forgot-password/confirm` | `challengeId`, `code`, `newPassword` | `204` after atomically consuming the code, replacing the password, and invalidating existing sessions.                                                    |

Full sign-in and setup success responses include the user profile. Add `GET /api/v1/admin/auth/session` to hydrate route guards on reload and `POST /api/v1/admin/auth/logout` to revoke and clear the current session. These endpoints supply session state for the browser guard and revoke sessions on sign-out.

## Session and OTP behavior

- Use short-lived signed JWTs in `HttpOnly`, `Secure` cookies through a same-origin API path. Validate issuer, audience, expiration, session scope, and the current PostgreSQL session and admin role on protected requests. Protect cookie-authenticated writes against CSRF. Use server-validated state to route the admin app.
- Tie OTP challenges to their account and purpose. Store a keyed digest of the code, expire challenges, cap verification attempts, and apply request limits per normalized phone and IP. A resend supersedes the previous code for that purpose. Consume successful codes once, transactionally with password replacement or session issuance.
- Return the same `202` response shape for eligible and ineligible numbers. Return generic errors for invalid credentials or verification failures. Use `400` for malformed inputs and `429` for throttled requests. Keep codes, passwords, and session tokens out of logs.

## Acceptance criteria

1. Both requested phone formats address one PostgreSQL user record and share the same phone-based request limit.
2. A provisioned admin can sign in with a password or SMS code. A user without the `admin` role cannot obtain an admin session.
3. OTP verification for an admin without a password grants setup access only. Concurrent setup attempts can set the first password only once.
4. Password reset accepts a valid reset code once, rejects sign-in codes, invalidates existing sessions, and allows the new password on the next sign-in.
5. Expired, superseded, and exhausted challenges fail. Concurrent confirmation requests can consume a valid challenge only once.
6. On direct navigation and reload, each page and protected route follows the actual session state. Signing out clears access, and production admin auth works without mock services.
7. User profile responses contain the required fields, preserve multiple roles, and serialize dates in the specified ISO 8601 formats.

## Delivery sequence

1. Add PostgreSQL migrations for users, OTP challenges, and sessions. Establish the admin provisioning workflow.
2. Implement endpoint validation, the JWT guard, password hashing, and the SMS adapter. Verify the API against PostgreSQL with a test SMS adapter.
3. Integrate the three pages, the session store, and route guards. Verify sign-in, first-time setup, and recovery through the browser.

Before production rollout, confirm the SMS provider and sender, the source of initial admin profile data, and operational limits for OTP delivery, attempts, and session lifetime.
