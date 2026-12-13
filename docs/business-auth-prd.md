# Business authentication and role requests

## Outcome

A signed-in Gym4Me user can apply to be an owner or coach. An admin reviews the application in Admin → Roles. Approval immediately grants the corresponding role on the applicant's existing account. An owner can then sign in to the business panel. A coach can continue to profile completion in the application. Both receive the decision by SMS.

## Application and review

`POST /api/v1/account/roles` requires an account JWT. The body contains `requestedRole` (`owner` or `coach`), `name`, `phoneNumber`, and `description`. Require nonblank name and description. Bind the request to the authenticated user ID and require the normalized phone to match the account's verified number. The submitted name is a snapshot for review. Return `201` with the request ID, status `pending`, and submission timestamp. Return `409` for an already-held role or a duplicate pending application for that role. A rejected applicant can reapply.

| Admin API                                     | Behavior                                                                                                                                       |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/v1/admin/role-requests`             | Paginate newest first, with status and requested-role filters. Return request ID, applicant name, requested role, status, and submission time. |
| `GET /api/v1/admin/role-requests/:id`         | Populate the details dialog with submitted fields, decision time, reviewer, and rejection reason when present.                                 |
| `POST /api/v1/admin/role-requests/:id/accept` | Grant `business` for an owner or `coach` for a coach. Preserve every existing role.                                                            |
| `POST /api/v1/admin/role-requests/:id/reject` | Require a trimmed, nonempty `reason`. Record the rejection and keep the user's current roles.                                                  |

Only admins can list, inspect, or decide requests. The Roles screen initially shows pending requests. In the dialog, show the reason input when Reject is selected and explain that the applicant will receive the entered text by SMS. Refresh the row after a decision. If another admin has already decided, return `409` and display the recorded outcome.

## Decision messages

| Decision       | SMS content                                                                               |
| -------------- | ----------------------------------------------------------------------------------------- |
| Owner accepted | “Your owner request was accepted. Sign in to your business panel at {businessSignInUrl}.” |
| Coach accepted | “Your coach request was accepted. Complete your coach profile at {coachProfileUrl}.”      |
| Rejected       | “Your {requestedRole} request was rejected. Reason: {reason}”                             |

Send to the verified account number. Configure destinations per environment. Commit the decision, reviewer, role grant, and one outgoing message in a single PostgreSQL transaction. Allow only a pending request to transition. A worker retries failed deliveries using the decision ID as its deduplication key and records delivery status for operations.

## Business authentication

All routes below use `POST /api/v1/business/auth` followed by the path shown. Require the current `business` role for every successful authentication and protected business operation. A user with both coach and business roles qualifies.

| Path                       | JSON fields                   | Result                                                                                                                 |
| -------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `/otp`                     | phoneNumber                   | Return 202 and an opaque challengeId. Send a sign-in OTP to eligible users.                                            |
| `/otp/confirm`             | challengeId, otp              | Consume the code. Return a business JWT if a password exists, or a setup-only JWT with needsPasswordSetup set to true. |
| `/login`                   | phoneNumber, password         | Verify the password and return a business JWT and user profile.                                                        |
| `/set-password`            | password, with setup JWT      | Atomically set the first password only while the hash is null. Return a full business session.                         |
| `/forgot-password`         | phoneNumber                   | Return 202 and an opaque challengeId. Send a reset code to an eligible user with a password.                           |
| `/forgot-password/confirm` | challengeId, otp, newPassword | Consume the reset code, replace the hash, invalidate prior sessions, and return 204.                                   |

Apply the same initiation response for unknown and ineligible phones. Bind each challenge to its account, purpose, and business audience. Store only a keyed digest of the code, enforce expiry and attempt limits, throttle sends by phone and IP, and consume a successful code atomically. Issue expiring signed JWTs and verify signature, issuer, audience, expiry, and session validity. Limit setup tokens to first-password setup. Share password hashing and session invalidation with the admin auth design.

## Business app pages

- `/business/auth/sign-in` supports password and SMS sign-in. Keep OTP entry and resend on the page. Route a setup session to first-password setup and a full session to the panel.
- `/business/auth/set-password` requires a valid setup session. Collect and confirm the password, then open the panel. An expired setup session returns the user to sign-in.
- `/business/auth/forgot-password` collects the phone first, then the code and confirmed new password. On success, return to sign-in.

Use the business app's existing auth layout and route guards. Provide field validation, pending submission, invalid credentials, expired code, and resend cooldown states. Wire production sign-in and protected routes to the backend.

## Persistence and delivery order

1. In `apps/backend`, implement the shared PostgreSQL account schema and migrations aligned with the admin authentication PRD. Every account exposes id, phoneNumber, firstname, lastname, birthdate, and a unique array of roles drawn from user, admin, business, and coach. Store birthdate as DATE and return YYYY-MM-DD. Return timestamps as UTC ISO 8601 strings. Store a nullable Argon2id password hash. Normalize Iranian mobile numbers before validation, uniqueness checks, lookup, storage, and throttling. Both `09383729627` and `9383729627` resolve to `+989383729627`. Accept canonical input too.
2. Implement the account request endpoint and admin decision APIs with role-request history, a partial unique index on pending user/role pairs, and the SMS outbox. Connect the Roles list and details dialog in `apps/admin`.
3. Implement the six business auth endpoints and wire the three pages in `apps/business`. Configure the SMS provider, business sign-in URL, and coach profile destination before release.
4. Verify end to end against PostgreSQL with a test SMS adapter. Submit both role types, race two admin decisions, and simulate SMS failure and retry. Confirm the winning decision grants exactly the intended role and produces one queued message. Check rejection reason delivery, reapplication, coach-only access denial, and successful owner sign-in using both number formats. Exercise first password setup, subsequent password login, reset, stale sessions, OTP replay, and direct navigation to protected routes.
