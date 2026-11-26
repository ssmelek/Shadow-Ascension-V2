# SHADOW ASCENSION — System Hardening Changelog

Branch: `fix/audit-hardening`
Scope: full remediation of the internal audit gap register (G-01 … G-12), guided by the Core Law:

> "Your rank is not determined by how long you have trained. Your rank is determined by what you have become capable of doing."

Every fix preserves the system's philosophy: capability-gated progression, offline-first resilience, and honest telemetry — the System never lies to the Hunter.

---

## Gap Register — Remediation Map

| ID | Severity | Gap | Fix | Files |
|----|----------|-----|-----|-------|
| G-01 | Critical | All progression in single-layer localStorage; cleared storage = total loss | **Offline Archive**: every `shadow_ascension_*` write is intercepted and mirrored to IndexedDB; quota-failed writes are captured in the mirror; boot-time restore (missing/corrupt keys recover automatically); daily rotating snapshots (7 kept); checksummed export/import UI ([ SHADOW ARCHIVE ] panel); `window.ShadowArchive` console API | `src/services/offlineArchive.ts` (new), `src/main.tsx`, `src/App.tsx` |
| G-02 | Critical | Model id `gemini-3.8-flash` does not resolve on any public Gemini endpoint; failures were silent | Model configurable via `GEMINI_MODEL` (default `gemini-2.5-flash`); all AI failures return `fallback: true` + `degraded` + explicit `notice` so the client can label localized protocols honestly; startup banner reports AI Core state; new `/api/system/status` exposes model + health | `server.ts`, `.env.example` |
| G-03 | High | AI endpoints: no rate limiting, no auth, 10 MB bodies | Per-IP sliding-window rate limit (429 + `Retry-After`), optional `SYSTEM_ACCESS_KEY` header auth, body cap 1 MB, JSON error handler (no HTML stack pages) | `server.ts` |
| G-04 | High | No tests, no CI | Vitest suite enforcing the Core Law (rank can never be bought with XP; advancement is capability-gated), level math, readiness algorithm, storage round-trips + GitHub Actions CI (typecheck → test → build → artifact) | `src/__tests__/hunterEngine.test.ts`, `.github/workflows/ci.yml`, `package.json` |
| G-05 | High | SDK calls `/api/gemini/recovery-plan`, an endpoint that does not exist | Recovery readiness is now computed locally via `HunterEngine.calculateReadiness` (deterministic, zero network); new `getSystemStatus()` client method for the real status endpoint | `src/sdk/index.ts` |
| G-06 | High | PWA has no service worker — installed app fails offline | Offline-first service worker: shell + hashed assets cached, navigations fall back to shell, `/api/*` always live, Google Fonts cached; registration is guarded (skipped on `file://` APK shell) | `public/sw.js` (new), `src/services/offlineArchive.ts`, `scripts/build_apk.py` |
| G-07 | Medium | Manifest shortcuts (`/?tab=calisthenics`, `/?tab=scholar`) never parsed | Deep links honored once on boot for primary tabs and all sub-views, then URL is cleaned | `src/App.tsx` |
| G-08 | Medium | `package.json` named `react-example` v0.0.0 | Renamed `shadow-ascension` v1.0.0 with description; `test`/`test:watch` scripts added | `package.json` |
| G-09 | Medium | 3.3 MB binary APK duplicated at repo root and `public/` | Root duplicate removed; `public/` copy remains the served artifact (build script writes both at build time) | deleted `shadow-ascension.apk` |
| G-10 | Medium | APK build brittle: hardcoded `android-23` jar, missing icon crashes build | Platform jar auto-detected (highest installed), tools resolved via PATH with clear errors, icon falls back to an embedded generated crest, version + output paths configurable via env | `scripts/build_apk.py` |
| G-11 | Medium | Scholar-quiz / cognitive-reframe endpoints returned hard 500s on AI failure | Unified degradation contract: every AI endpoint returns 200 with a doctrine-consistent fallback payload + `degraded` flag — the System never abandons the Hunter mid-session | `server.ts` |
| G-12 | Low | `.env.example` undocumented | All System Core variables documented (model, access key, rate limits, port) | `.env.example` |

---

## Persistence Model (G-01 in depth)

```
Layer 1  localStorage            primary live store (HunterStorage)
Layer 2  IndexedDB mirror        every write mirrored <400ms; captures
                                 quota-failed writes as 'pending'
Layer 3  Daily snapshots         7 rotating full-state snapshots
Layer 4  Shadow Archive file     checksummed export/import (portable)
```

Boot order: `installOfflineArchive()` completes restore **before** the first `HunterStorage` read, so restored data is visible on first render.

Honest limits (documented in-app): "Clear site data" wipes Layers 1–3 together; Layer 4 (the exported file) is the only cross-device / post-wipe guarantee. The ARCHIVE panel says exactly this.

## Verification

- `npm run lint` — typecheck
- `npm test` — Core Law suite (vitest)
- `npm run build` — production bundle
- `npm run build:apk` — signed APK (requires Android build tools; see `scripts/build_apk.py` header)

## Deferred by design (roadmap items, not defects)

- Server-side accounts / cloud sync — the product is deliberately offline-first; cloud sync remains a Later-phase RICE item.
- Push notifications — preference plumbing exists; delivery requires a real backend channel (Later phase).
