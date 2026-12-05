# Cloudflare platform review for Kova

This is an engineering reference, **not** proof that Kova is complete or ready
for production. It records selected official platform material relevant to the
independent Worker. Cloudflare changes its plans, quotas and APIs; re-check the
linked documentation and the account's actual limits before deployment.
Do not deploy to or alter `kova-inc`, its production/preview builds, or real
user data as a side effect of development. The current Worker remains a
prototype with mock and local workerd tests, not verified AList parity.

## Runtime and operating model

- [Workers limits](https://developers.cloudflare.com/workers/platform/limits/):
  each isolate has a shared 128 MB memory limit across concurrent requests;
  Workers Free lists a 10 ms CPU limit per HTTP invocation and 100,000 requests
  per day. Subrequest, request-body and connection limits also apply. A local
  emulator or bundle dry-run does not prove compliance under real load. The
  current 8 MiB upload is buffered and copied; several simultaneous requests
  can consume much more than 8 MiB. Measure before choosing production limits.
- [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/),
  [R2 pricing](https://developers.cloudflare.com/r2/pricing/) and
  [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) are
  separate. Free tiers, account eligibility and payment verification vary. Do
  not imply that activating R2 is always card-free or that use is unlimited.
- Workers are not native long-running processes and cannot run the existing
  native server unchanged. Deliver API and auth directly in Workers, with D1
  metadata and R2 or remote providers; do not call a Render origin as a
  substitute for the requested independent backend.

## State, isolation and recovery

- [D1 API](https://developers.cloudflare.com/d1/worker-api/d1-database/):
  prepared statements bind parameters and `batch` commits its statements as a
  transaction, rolling back on failure. A D1 transaction does **not** include
  a separate R2 write or a remote provider operation. Model partial success,
  retries, reconciliation and revoked sessions explicitly.
- [D1 read replication](https://developers.cloudflare.com/d1/best-practices/read-replication/)
  is opt-in via the Sessions API; without it queries use the primary. A
  first-unconstrained replica can lag. Do not use stale reads for login,
  revocation, authorization, or destructive decisions without an explicit
  consistency design and corresponding real-service tests.
- [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) constrain
  database sizes, queries and recovery windows. D1 Time Travel is not a backup
  of R2, mounted providers, external vault keys or user files. Restore drills
  must cover a consistent metadata/object pair, external secrets and login;
  restoring D1 in place is destructive. Never run a migration on user data
  without verified backups and a tested rollback/recovery plan.
- [R2 consistency](https://developers.cloudflare.com/r2/reference/consistency/):
  direct R2 operations are strongly consistent, but a negative read following
  an ambiguous in-flight write does not prove that write will not later commit.
  Conditional create is evaluated atomically; the API and S3 semantics differ
  in places. Custom-domain caches have different visibility. A conditional
  retry and 409 alone cannot identify which concurrent payload was stored.
- [Workers R2 API](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/):
  `put` supports conditional operations and a stream requires a known length;
  listing may return fewer objects than requested and cursor handling matters.
  [Multipart](https://developers.cloudflare.com/r2/api/workers/workers-multipart-usage/)
  requires explicit state across requests. Plan ownership, upload IDs,
  abort/expiry, retries, quota, integrity, client disconnect and concurrent
  completion before implementing it. Never assume a local emulator proves
  real-provider atomicity or limits.

## Security and deployment gates

- [Workers rate limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
  is scoped by location and approximate, not a strict global quota. If strict
  per-account limits are required, evaluate correctly sharded coordination and
  its cost/failure behavior. Do not market per-isolate counters or IP-only
  limits as complete protection.
- Production needs a complete account lifecycle, robust auth, session
  revocation, CSRF protections, per-path RBAC, non-enumerating errors, audit
  logging without secrets, abuse controls, encrypted credentials and key
  recovery. The legacy `/v1` bearer API can bypass owner prefixes and must not
  coexist as a production isolation boundary. These are requirements, not
  claims about the current implementation.
- [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)
  can connect GitHub directly, without a deploy badge. **Settings → Builds →
  Disconnect** stops the repository connection. Production and preview branch
  controls are distinct; previously connected workers may use the legacy
  preview model. `wrangler versions upload` still uploads code and is not a
  substitute for disconnecting when no cloud change is authorized. A missing
  root Wrangler config can trigger Astro auto-configuration and deploy the wrong
  artifact. Never auto-configure the repository root as the Kova Worker.
- For a future Git-integrated install, define explicit config, pinned tooling,
  correct root/entry point, separately provisioned production/preview resources,
  secrets in runtime secret storage, reviewed migrations and non-destructive
  deployment/rollback. Build success or `/ping` does not validate D1, R2,
  login, providers, data recovery or AList compatibility.

## Completion criteria, not yet met

1. Enumerate original AList API, driver and frontend behavior; implement or
   explicitly track each gap, including sharing and WebDAV write semantics.
2. Test adversarial auth/RBAC and user-isolation races, uploads and recovery,
   and obtain independent security review.
3. Exercise real isolated Cloudflare resources, provider accounts and actual
   browsers/clients with disposable data; run resource and cost/load tests.
4. Demonstrate migration and backup/restore with verified keys and mounted
   files; validate failures and rollback without production data.
5. Finish bilingual, accessible UI and operating guides; keep limitations
   explicit until the above evidence exists.
