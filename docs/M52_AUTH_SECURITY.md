# M5.2 OIDC and admission security

## Trust boundary

Google Authorization Code + S256 PKCE is server-managed. Only `openid email profile` are requested. Discovery URL, issuer, authorization/token endpoint and JWKS URL are fixed official Google endpoints; request data never chooses these URLs. HTTP requests have timeouts, response limits, no redirects or environment proxy trust. JWKS cache is bounded and refreshes on an unknown kid, with a short refresh throttle. Existing `TokenVerifier` supplies RSA/JWK validation; the Google-specific claim policy handles Google's ID-token lifetime rather than reusing the earlier short-lived resource-server token policy indiscriminately.

Validate RS256 signature, kid/header allowlist, issuer, audience, iat/exp, subject, nonce and strictly verified email. State and browser binding are random hashes in a five-minute single-use PostgreSQL transaction. PKCE verifier is Fernet-encrypted at rest; code exchange is backend-only. Return targets are exactly `/` or `/?view=my-learning`. Callback failure redirects to a generic denied/unavailable screen without code, token, email or provider error detail. No refresh tokens, Google token storage or browser bearer credentials.

References: [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect), [Google web-server OAuth flow](https://developers.google.com/identity/protocols/oauth2/web-server). Real Google Console enrollment/login has **not** been performed here.

## One identity system

Existing `learning.users` and `identity_bindings` remain the sole account identity source. Identity key is canonical trusted issuer + Google sub, hashed using the existing helper. Email only selects a pre-created invitation, never the user primary key. Invitations normalize ASCII email case/whitespace; hashes are pseudonymous and dictionary-guessable, **not anonymization**. The initial beta accepts ASCII email addresses only.

Acceptance is atomic. Repeated login for the same subject reuses the stable identity. A different Google subject cannot claim an already accepted email invitation. Cross-tenant bindings fail closed. No public signup/invite/admin endpoint.

Trusted operator CLI: `python -m app.learning_sync.invite_admin create|revoke --tenant <beta-tenant-uuid> --days 30`. DSN supplied through private process environment as `M52_ADMIN_DSN`; the CLI prompts for the email with hidden input. No administrator credentials are stored in the repository. Revoked invitations cannot be silently reactivated; a future re-invitation policy requires review. Invite expiration or revocation blocks existing sessions on the next request; in-flight admitted transactions finish before a conflicting revocation commits.

## Session and CSRF

Opaque random256-bit cookies; database stores SHA-256 only. Eight-hour absolute expiry, rotation on each login and server-side logout. HttpOnly, SameSite=Lax, host-only Path=/; HTTPS uses Secure and `__Host-` names. HTTP is accepted only for loopback development. BFF frontend/backend host must match; use a same-origin `/api` proxy. All unsafe learning routes, compatibility routes and logout require exact frontend Origin and HMAC-derived in-memory CSRF proof. Logout cancels client operations immediately; the UI does not claim success until backend invalidation is confirmed.

Every learning transaction repeats admission/generation validation while holding owner and admission locks. Data deletion advances generation so old cookies/queues cannot resurrect facts. Re-login retains identity and starts empty learning state. The existing full account-delete route suspends identity; this is separate from deleting learning records.

The app DB role is neither superuser nor BYPASSRLS. Owner-qualified predicates, FKs and FORCE RLS protect learning facts. Authentication lookup tables are trusted service-only global tables; possession of application database credentials would cross that trust boundary. Do not expose database credentials or direct SQL APIs to clients.

## Operational boundary / remaining review

Do not log request query strings, callback codes, cookies, DSNs or exceptions containing connection settings. Existing structured request middleware omits these fields. Start Uvicorn with `--no-access-log`; reverse proxies must similarly omit callback query strings. Add no external analytics. Default AI and Judge gates are unchanged.

Expired login transactions are cleaned on login initiation; expired sessions are cleaned on successful login. No scheduled retention service was activated. The pending queue/cache remains browser data, can be erased by the user, and is not encrypted against malicious extensions or same-origin script compromise. No browser fingerprint/IP telemetry is added. Tight CSP, reverse-proxy TLS/access-log verification, durable secrets management/rotation, operational backups, distributed login throttling and a real-provider acceptance test remain release review items. The global login-transaction capacity limit is a beta resource bound, not comprehensive anti-abuse protection.
