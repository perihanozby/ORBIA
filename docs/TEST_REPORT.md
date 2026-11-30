# Test report — current 2026-11-30 checkpoint

App com.asteriagod.orbia, version1.0.0/code2. This section supersedes older artifact hashes and device-authorization statements.

| Check | Executed result | Scope |
|---|---|---|
| TypeScript | PASS | npx.cmd tsc --noEmit |
| Automated tests | PASS | 19 suites, 31 tests, no failures; Jest --runInBand |
| Formatting | PASS | npm.cmd run format:check; current TS/TSX/test files |
| ESLint | PASS with warnings | 0 errors, 55 warnings, principally inline styles; no blanket rule disabling |
| Dependency security | PASS at audit time | npm audit: found 0 vulnerabilities after authorized network retry; not a guarantee against future advisories |
| QA APK / R8 | PASS | ARM64, optimized non-debuggable test build signed with existing public debug key |
| Release AAB | PASS, unsigned | ARM64 + ARMv7; bundleRelease and lintRelease |
| Android lint | PASS with warnings | 0 errors, 24 warnings; includes template private resources, icon shape/duplicates and version advice |
| AAB structure | PASS | Official checksum-verified bundletool validate; embedded JavaScript, 32 native libraries checked; PAGE_ALIGNMENT_16K bundle configuration |
| QA artifact | PASS | Embedded JavaScript, 16 ARM64 libraries, ELF LOAD/RELRO structural checks, zipalign -c -P 16 4 and apksigner verify |
| Manifest | PASS | New package, min24/target36/compile37, no INTERNET/exact-alarm/overlay/foreground-service permission, allowBackup false and explicit cloud/device-transfer exclusions |
| Notification icon retention | PASS | aapt2 resource inspection confirms drawable/ic_notification survives shrinking after unique keep filename fix |
| Redmi install and startup | PASS | adb install -r Success, native Today UI and process verified; cold start and foreground-return smoke checks |
| Device interactive workflow QA | BLOCKED | MIUI denies injected taps with INJECT_EVENTS even after user requested retry; CRUD, SAF restore, delivery/reboot, TalkBack/font scale and full focus lifecycle not certified |
| Play / production signature | NOT EXECUTED | No production key generated, AAB unsigned, nothing uploaded/published |

### Artifact identities

- AAB: android/app/build/outputs/bundle/release/app-release.aab; 29910592 bytes; SHA-256 aa6072c7ff3c8f8ef6079855e8fc874e7c7bb9dbebca1fda4aeed1ce76975dff.
- QA APK: android/app/build/outputs/apk/qaRelease/app-qaRelease.apk; 24328483 bytes; SHA-256 f1f5a1899f16b672ea54ff3fda7be574ae3c7c4a1cf5f4503e9d1a6afaa62f66. Never upload this public-debug-key package to Play.
- Machine-readable record: release/validation.json. Build logs and detailed local reports are in ignored .tooling/. Native alignment is structural evidence, not a 16KB runtime test.

### Tests actually covered

Real Node SQLite fixtures exercise persistence, foreign keys, rollback/restore, Focus Three limits, recurrence/idempotence, metadata, schema1–4 migrations (including an existing v3 fixture), goal activity history, explicit deletion and strict legacy/current backup parsing. Domain tests cover calendar/leap years/week starts, streak/adherence, reminder plans, locale-aware search and strict timestamps. React tests cover onboarding, note autosave and restore confirmation boundaries. These do not substitute for Android native file picker, SQLite runtime or notification delivery tests.

### Failures discovered and fixed

The first full Android lint failed because a protected permission-removal marker was treated as a requested permission; narrow marker-only suppression preserves actual removal. The first R8 device launch crashed in WorkManagerInitializer while reflectively constructing WorkDatabase. Targeted keep rules for WorkDatabase/WorkDatabase_Impl fixed startup; matching NotifeeCoreDatabase/NotifeeCoreDatabase_Impl rules fixed an initial reminder warning. Subsequent installed builds reached Today without those errors. Resource inspection then found the notification drawable removed because React Native generated raw/keep.xml overrode the app's same-named keep file; the app now uses a unique filename and the drawable is present. No destructive storage workaround or blanket R8 disablement was used.

### Device limitations and data preservation

Redmi Note9S Android11 had 1,147,704 KiB free before installation. Only install -r, app launch/force-stop, home/foreground smoke checks, UI inspection and read-only diagnostics were used. No uninstall, pm clear, deletion or restore was issued. Legacy com.orbia.productivity was listed initially but absent from final enumeration; why this changed externally is unknown. No legacy-data migration is claimed. User-selected Turkish preference persisted across replacement installs/cold start.

Current screenshots are local QA evidence, not a completed Play screenshot set. Older launcher screenshots include unrelated user UI and must not be published. No device permission dialog, actual notification delivery, native backup round trip, complete task/goal/habit workflow, newer Android target behavior, API24 startup or 16KB device runtime has been certified.


## Historical record (superseded where noted)

﻿# Test report — 2026-11-14 final checkpoint

## Executed verification

| Check | Result | Evidence / scope |
|---|---|---|
| SDK installation | PASS | sdkmanager exited 0; source.properties inspected for Platform 37.0 revision 2, Build Tools 37.0.0, NDK 27.1.12297006 and CMake 3.22.1 |
| Formatting | PASS | Prettier executed on changed TS/TSX/test/config files |
| TypeScript | PASS | npx tsc --noEmit, exit 0 |
| ESLint | PASS with warnings | npm run lint, exit 0; 0 errors, 32 warnings, primarily inline styles plus render callback guidance |
| Automated tests | PASS | npm test -- --runInBand: 9 suites, 19 tests, 0 failures; last run 8.057 seconds |
| Metro standalone Android bundle | PASS | Explicit bundle command produced JS and 19 assets; Gradle subsequently bundles current JS into APK |
| Android debug build | PASS, ARM64 only | Gradle assembleDebug with -PreactNativeArchitectures=arm64-v8a and SDK auto-install disabled; final build 43 seconds, 262 tasks |
| Embedded JS / native ELF checks | PASS | scripts/verify_apk.py: embedded JS present, all 16 ARM64 libraries meet checked LOAD/RELRO criteria |
| ZIP alignment | PASS | zipalign -c -P 16 4, exit 0 |
| APK signature | PASS | apksigner verify, exit 0; standard debug signing, not production credentials |
| Manifest identity/target | PASS | Generated merged debug manifest: com.orbia.productivity, target API 36 |
| Native device / visual / TalkBack / performance | NOT TESTED | No physical-device authorization, emulator or device access |
| Release AAB / signing / Play submission | NOT TESTED | No production credentials generated and no publication |

## Final APK

Path: android/app/build/outputs/apk/debug/app-debug.apk

ABI: arm64-v8a only. Size: 62,264,570 bytes.

SHA-256: AEDD00575E3E804A50CEAE0BE476C808D10CB050BE4270FE7336059A9757B408

This APK includes the actual ORBIA feature implementation, schema version 3, repeating tasks and subtasks; it is not the default template. Embedded JS supports offline startup without Metro. Successful packaging does not verify startup or native persistence on a device.

## Automated coverage

- Domain: title/date validation, Focus Three limits/idempotence/date isolation, goal progress and habit-record uniqueness.
- Actual Node SQLite: CRUD, foreign keys, cascade/SET NULL behavior, transactions/rollback, initial schema, future-version rejection, version 1-through-3 migration, disk-file close/reopen persistence.
- Interactions: onboarding to Today; task editor save and completion; goal/milestone and habit creation; localization catalog parity; stable-ID note autosave.
- Backup: roundtrip, relationship/duplicate/malformed/future-version rejection, legacy format compatibility, recurring successor/subtask restoration.
- Recurrence: daily/weekly calendar boundaries and leap/month-end clamping; exactly one successor after repeated completion/undo; subtask progress preservation and reset in new occurrences.
- Focus: monotonic elapsed time, pause/resume and process-dead-time exclusion.
- Theme: key body/secondary/button contrast pairs at least 4.5:1. This is not full accessibility certification.

Native SQLite and notifications are mocked only at the JS/native boundary in interaction tests. Repository tests execute real desktop SQLite; they do not replace testing Nitro SQLite on Android.

## Failures encountered and disposition

- platforms;android-37 unavailable: corrected to official package ID platforms;android-37.0.
- First dotted Gradle property was split by PowerShell, shadowing the Android extension: fixed quoting.
- Library default Build Tools 36.0.0 was absent: finalized library configuration to use approved installed Build Tools 37.0.0, without installing another version.
- Initial four-ABI build explicitly stopped to validate current source as ARM64; universal/multi-ABI APK completion is not claimed.
- Jest ESM/native test setup and Node SQLite types corrected. One UI test hit its original 5-second timeout during native compilation; timeout increased to 30 seconds and final suite passed. No failed assertions suppressed.
- Initial custom RELRO check was overly strict. Corrected against Android's documented separate-LOAD exception; all libraries rechecked. Source: https://developer.android.com/guide/practices/page-sizes . Device runtime compatibility still unverified.
- apkanalyzer permissions succeeded; subsequent binary manifest identity/target queries encountered AccessDenied. Identity/target verified from generated merged XML instead. No device involved.

Known warnings: Gradle/AGP and dependency deprecations; 32 ESLint warnings. npm installation audit reported 17 findings (9 low, 8 moderate); earlier production-only audit reported 4 low CLI/deepmerge findings. No forced or incompatible dependency downgrade applied; final release dependency audit remains required.

## Not verified

Full product completeness, recurrence DST device behavior, all locales at large text sizes, native SQLite process restart, notification delivery/reboot/timezone handling, timer process-death integration, file sharing, frame timing, other ABIs and release AAB. No production-ready claim.
