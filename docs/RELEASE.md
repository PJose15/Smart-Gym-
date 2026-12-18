# Nexera release guide

Use this with the [phase coverage and automated checks](../design/signature/IMPLEMENTATION.md). Keep separate environments for local testing, staging and production. Never put key values in issue reports, chat, screenshots, logs or tracked files.

## 1. Reproduce the automated checks

Use Node 22.13 or later, pnpm 10.29.1 and Chrome. Start at the repository root in a clean checkout. Follow the [verification commands](../design/signature/IMPLEMENTATION.md#verification) to set **synthetic** public values and run `pnpm preflight`. Close that shell before loading release settings.

The [CI workflow](../.github/workflows/ci.yml) builds the Next application and three Expo bundles. It runs both native Jest presets, Chrome with axe, app and package tests, and two PostgreSQL suites with simulated hosted services. Separate native jobs compile an Android ARM64 APK using test signing and an unsigned iOS simulator release. The jobs discard native outputs. Never distribute CI builds to members.

### Dependency checks

Run `pnpm audit --prod` and `pnpm audit` against the frozen lockfile. Record the date and any unresolved findings. The workspace pins transitive dependency versions in [package.json](../package.json). Four small [pnpm patches](../patches) adapt older callers to newer dependency interfaces. Expo Router's query parser reads the URI decoder's default export. The legacy cleanup utility handles the promise from glob. Jest 29's runtime and coverage reporter use glob's named exports. When upgrading Expo or Jest, remove patches that are no longer needed and repeat the native, browser and test builds.

## 2. Prepare staging

1. Use a dedicated Supabase project and a stable HTTPS web origin. Confirm backups and a restore path. Enable Auth, Storage, Realtime, Vault, pg_cron and pg_net. Use synthetic users in two gyms, with member, trainer, staff, owner and platform admin coverage.
2. Review the [migration history](../supabase/migrations) against the selected project. Apply pending files in numeric order through 049 using the migration owner. Check existing policy and function differences before resolving drift. The migrations include row-level security. Avoid importing legacy demo data into live projects.
3. Review [049](../supabase/migrations/049_release_scheduler.sql) before applying. It updates seven named schedules, removes the missing readiness warmup and retires two historical Edge Function schedules if their legacy URL is unset. Preserve custom schedules separately. Readiness still refreshes on demand and after a session.
4. In Supabase Vault set `nexera_base_url` to the web HTTPS origin and `nexera_internal_webhook_key` to the same independent secret as the web server's `INTERNAL_WEBHOOK_KEY`. Set both together only when the staging services are safe to receive scheduled traffic. The scheduler keeps a fallback for existing installations with both `app.settings.base_url` and `app.settings.internal_webhook_key`. Do not put a database service-role key into job commands.
5. Run [hosted-readiness.sql](../supabase/tests/hosted-readiness.sql) as the operator. Review any false rows. This query checks metadata and Vault configuration without exposing values. Confirm actual delivery separately with cron history and pg_net status codes. A queued request alone cannot prove delivery.

## 3. Connect the services

Configure Vercel at the repository root with the Next.js preset, [vercel.json](../vercel.json), the [web variable inventory](../apps/web-admin/.env.example) and a distinct set of preview values. Configure EAS with the [mobile variable inventory](../apps/mobile/.env.example). Rebuild clients after changing public values.

| Service | Release settings and checks |
| --- | --- |
| Client origins | Use the same bare HTTPS origin for `NEXT_PUBLIC_APP_URL` and `EXPO_PUBLIC_API_URL`. Match both Supabase URLs to the same project. Use publishable or anon keys for clients. Additional trusted browser origins go in `CORS_ALLOWED_ORIGINS`. |
| Authentication | Keep `SUPABASE_SERVICE_ROLE_KEY` on the server. Disable `NEXT_PUBLIC_DEV_OTP`. Configure the staging site URL, email redirects and SMS provider. Verify new and returning users, failed codes and sign-out. Configure provider or gateway rate limits across workers. In-process windows reset on restart. |
| Billing | Use Stripe sandbox keys and six distinct recurring price IDs for Starter, Growth and Pro, each monthly and annual. Register `/api/billing/webhook` with its own signing secret. Test checkout completion and expiration, subscription creation, change, cancellation, trial ending and failed payment. Replay an event and confirm access reflects Stripe exactly once. Use separate live IDs and signing secret at promotion. |
| AI and agents | Use a server-only `GEMINI_API_KEY` and verify one approved synthetic request. Set a budget and confirm fallback when unavailable. Disable `DEMO_ECHO_AGENTS`. Configure both Uptimize variables only if external forwarding is approved. |
| Push | Set a matching `NEXT_PUBLIC_VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY`. Set `VAPID_SUBJECT` to an operated contact. Link an EAS project via `EAS_PROJECT_ID`. Supply Android's matching Firebase file through the `GOOGLE_SERVICES_JSON` EAS file variable. Configure FCM and APNs credentials with the push provider. Verify opt-in, denial, local quiet hours, digests, notification links and token revocation. |

From a trusted operator shell with both sets of variables injected by the secret manager, run the following checks. Never copy server secrets into EAS or add public prefixes to them.

```sh
pnpm check:release staging
pnpm check:release staging --probe=https://your-staging-origin.example.org
```

Replace the example origin with the independently verified deployment URL. The first command checks local format and consistency. The probe requires a matching origin, verifies anonymous denial and sends the internal key to the protected readiness endpoint with redirects disabled. It tests read access to core tables using HEAD. It does not submit a workout, send a notification, display keys or verify billing. A protected preview may need a private access route that can reach the app. Keep deployment protection enabled.

## 4. Test signed clients

Use the EAS project that owns `com.nexera.app` on both platforms. Confirm the team, signing access, registered iPhones, remote build numbers and preview environment before starting a cloud build. Use the [device profile](../apps/mobile/eas.json) for internal testers. The preview profile targets an iOS simulator. From `apps/mobile`, authorized operators can run the following commands.

```sh
eas build --platform ios --profile device
eas build --platform android --profile device
```

Record the commit, OS, device model, build identifier and pass or failure for each check.

* Print a staging machine label from the owner tools. Scan its `/m/<qr_slug>` HTTPS URL with the phone camera and in-app scanner. Verify gym, machine, setup, manual entry, disabled equipment, camera denial and permission recovery. Check an existing label before reprinting.
* Start training, save a set, background the app, force-close it offline and reopen it. Reconnect, replay a pending write, correct a set and check the web history. Check points, total volume and set count for duplicates. Verify manual logs stay separate from rewarded sessions.
* Change units and language. Try large text, reduced motion, VoiceOver and TalkBack. Save a routine, resolve a schedule conflict, review a coach suggestion and decline sharing. Verify image upload and member privacy before and after sign-out on a shared device.
* Test staff access through the responsive web workspace linked from the app. Verify trainer, owner and admin boundaries across both gyms. Exercise checkout and webhook retries only in the sandbox.

## 5. Promote and recover

Keep a record of the last working web deployment, mobile builds and database recovery point. Require green CI and successful staging checks on the same revision. Run `pnpm check:release production` with production-scoped operator settings. Review public URLs, store metadata, privacy disclosures, support contacts and provider budgets. Confirm [Apple's SDK minimums](https://developer.apple.com/support/upcoming-requirements/requirement-20260428a/) and [Google Play target requirements](https://support.google.com/googleplay/android-developer/answer/11926878) for the actual artifacts.

With release approval, promote compatible database changes, web deployment and signed production builds in that order. Check health and errors after each step. Stage store rollout separately. On regression, halt distribution, pause affected scheduled jobs, restore the last compatible web deployment and preserve receipts and offline writes. Review a forward fix or tested restore with the database owner before changing data. Do not reverse migrations blindly.
