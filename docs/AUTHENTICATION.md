# Elan Pilates — Authentication

> **No real credentials, tokens, cookies or keys from the source capture are
> copied into this project.** The source HAR contained a live bearer token, a
> customer key and a member email — these were used only to understand request
> structure and are **not** reproduced. All auth values in Elan are mock/synthetic.

---

## Auth model

The source backend authenticated with a **Bearer token**:

```
Authorization: bearer <token>
```

plus per-request context query params (`v`, `language`, `provider`/tenant).
Branch context was resolved separately via `GET /Customer/GetCustomerKey?branchKey=…`.

Elan adopts the same shape for its target backend:

- **Access token**: short-lived JWT sent as `Authorization: Bearer <token>`.
- **Refresh token**: longer-lived, stored securely; used to mint new access
  tokens when the access token expires (the source app re-used a long-lived
  token; Elan formalizes refresh).
- **Branch scope**: after login, resolve the active branch
  (`GET /api/branch`) and store `branchKey` in the session store.

The current mock layer does **not** enforce auth — every `/api/*` request is
treated as the single seeded member. Auth endpoints below are the **target**
design.

---

## Flows (inferred + target)

### Login
```
POST /api/auth/login
{ "identifier": "email-or-phone", "password": "••••••" }
→ { "accessToken": "<jwt>", "refreshToken": "<opaque>", "member": { ...Profile } }
```

### OTP (passwordless / phone verify)
```
POST /api/auth/otp      { "phone": "+9665XXXXXXXX" }      → { "ok": true }
POST /api/auth/verify   { "phone": "...", "code": "0000" } → { accessToken, refreshToken, member }
```

### Signup
```
POST /api/auth/signup
{ "name": "...", "phone": "...", "email": "...", "password": "...", "acceptTerms": true }
→ triggers OTP verify → on verify, member + tokens returned
```

### Forgot password
```
POST /api/auth/forgot   { "identifier": "email-or-phone" } → { "ok": true }  (sends OTP/link)
POST /api/auth/reset    { "token": "...", "password": "..." } → { "ok": true }
```

### Refresh
```
POST /api/auth/refresh  { "refreshToken": "..." } → { "accessToken": "<jwt>" }
```

### Logout
```
POST /api/auth/logout   → invalidates refresh token, clears session store
```

---

## Token handling

- Access token kept in memory + the session store; refresh token in secure
  storage (Keychain/Keystore on native, httpOnly cookie on web).
- The API client attaches `Authorization: Bearer <accessToken>` and the
  `language` param to every call.
- On `401`, the client attempts a single silent refresh, then retries; if refresh
  fails → sign out → Login.

---

## Secrets → environment variables

Real secrets are never committed. They map to env vars (values are placeholders):

| Env var | Purpose |
|---|---|
| `AUTH_JWT_SECRET` | sign/verify access tokens (target backend) |
| `AUTH_REFRESH_SECRET` | sign/verify refresh tokens |
| `SUPABASE_URL` | Postgres/Supabase project URL (target) |
| `SUPABASE_ANON_KEY` | client publishable key (target) |
| `SUPABASE_SERVICE_ROLE_KEY` | server-side service role (never client-exposed) |
| `OTP_PROVIDER_KEY` | SMS/OTP provider credential |
| `PUSH_PROVIDER_KEY` | push notification provider credential |
| `NEXT_PUBLIC_DEFAULT_BRANCH_KEY` | default branch (e.g. `530`) |

A `.env.example` should list these keys with empty/placeholder values. The mock
build needs **none** of them.

---

## Multi-tenancy note

The source was a white-label multi-tenant platform (`provider`/`ManageBy` = tenant
code). Elan is a single tenant; the `manageBy` field is retained as `"elan"` for
schema parity but carries no cross-tenant behavior.
