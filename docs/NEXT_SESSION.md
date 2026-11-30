# Next session — 2026-11-30

Read current TEST_REPORT.md, IMPLEMENTATION_PROGRESS.md, GOOGLE_PLAY_RELEASE.md and original MASTER_DIRECTIVE.md (React Native supersedes Flutter sections). Do not reinstall SDKs or restart from the template.

Publisher asteriagod; personal account; ORBIA support asterigod@gmail.com; app ID com.asteriagod.orbia. Keep private account address/phone out of artifacts. Production-access status/account age not established by account settings supplied by owner.

Current source implements tasks/goals/habits/notes/calendar/focus/insights, item/daily reminders, native SAF backup, SQLite4/backup3, TR/EN, themes, onboarding and error recovery. 31 tests/19 suites pass; typecheck/format pass; lint warnings documented. Two-ABI unsigned AAB and debug-key ARM64 optimized QA APK build and artifact checks pass. Current package installed and opens on Redmi Note9S Android11 after targeted WorkManager/Notifee R8 reflection fixes; do not remove those rules without a successful optimized device regression test. Unique raw/keep_orbia_notifications.xml prevents notification drawable stripping.

Next feasible steps:
1. Resolve MIUI's USB debugging (Security settings) INJECT_EVENTS restriction with owner at the phone, or perform guided manual QA. Prior permission and install/launch authorization persists; no need to ask again for the same authorized actions. Never bypass Android security controls.
2. Test actual Android task/subtask/repeat/FocusThree, goal/milestone/history, habit history/streak, note autosave/restart and focus background/process-death flows using clearly identified test records; never delete user data.
3. Verify native SAF save/open/cancel/invalid/preview/confirmed restore with a safe empty/test workspace, daily/item reminders and permission/battery/reboot behavior, then TalkBack/font scaling/dark mode/large data. Current device is Android11; obtain separate coverage for Android13+ permission, target36 edge-to-edge and 16KB runtime.
4. Capture and review actual current TR/EN store screenshots. Graphics/listings are prepared locally. Host release/privacy/index.html only with owner-approved destination; no public URL exists yet.
5. Confirm package/name availability and account production access, complete owner-reviewed Data Safety/content rating/audience/ads declarations and conditional personal-account closed testing. See PERSONAL_ACCOUNT_TEST_PLAN.md.
6. Prepare secure upload-signing custody, request explicit separate approval before any production key generation, validate signed AAB, retain exact maps/symbols and obtain publication approval. Never upload QA/debug-key APK.

Do not touch LumiBlock/LumuBlock or unrelated apps. No agent uninstall/pm clear/data deletion was performed. Legacy package initially existed but no longer appeared in final device query; no migration was performed and no legacy-data availability claim is safe. See APPLICATION_ID_MIGRATION.md. Latest artifact SHA values: TEST_REPORT.md / release/validation.json. No public Play upload or production signing has occurred.


## Historical record (superseded where noted)

﻿# Next session — current native strategy

Do not install Flutter/Dart. User approved SDK Platform 37, Build Tools 37.0.0, NDK 27.1.12297006, and separately CMake 3.22.1; all four installed from official SDK repositories. Exact platform package identifier is platforms;android-37.0. Existing SDK 35 components preserved. No Android Studio/emulator or production keys created.

Native app source exists: App.tsx, src/app, src/data, src/domain, src/features, src/theme, src/ui. Read IMPLEMENTATION_PROGRESS.md for implemented features and explicit gaps; TEST_REPORT.md for final command evidence. Original master directive remains MASTER_DIRECTIVE.md; React Native strategy supersedes Flutter-only instructions.

Process-only environment for builds:

```powershell
$env:JAVA_HOME = 'C:\Program Files\Eclipse Adoptium\jdk-17.0.21.9-hotspot'
$env:ANDROID_HOME = 'C:\Android\Sdk'
$env:GRADLE_USER_HOME = Join-Path (Get-Location) '.tooling\gradle'
```

No persistent PATH/environment changes required. Use the project-local Gradle cache; preserve SDK files. Quote dotted Gradle properties in PowerShell to avoid splitting them. Automatic SDK installation must remain disabled; any further SDK component needs separate approval.

```powershell
npm ci
npx tsc --noEmit
npm run lint
npm test -- --runInBand
.\android\gradlew.bat -p android assembleDebug '-Pandroid.builder.sdkDownload=false' --console=plain
```

For faster physical-phone-oriented debug iteration, pass '-PreactNativeArchitectures=arm64-v8a'; document that an ARM64-only APK does not establish all-ABI compatibility. Default project still lists four ABIs. Debug builds now bundle JS for offline use. Do not use npm run android or installDebug: no physical-device installation/launch approval.

Build logs: .tooling/build.log (ignored). First build populated caches and compiled native dependencies; changes to navigation/SVG/Notifee require a fresh build before accepting an APK. Do not claim a stale artifact represents current source.

Continue the outstanding features and QA from IMPLEMENTATION_PROGRESS.md. Verify native SQLite reopening, autosave, focus background/restart recovery, notification delivery/denial/reboot/timezone changes, export/import sharing and large text on an authorized device. Device QA and production signing/publication remain unauthorized. No need to re-request previously approved SDK packages.

## Latest result — resume here

Current ARM64 APK successfully built, signed with debug key and checked for embedded JS plus 16 KB ZIP/ELF/RELRO structure. 19/19 tests across 9 suites pass; TypeScript passes; ESLint passes with 32 warnings. See TEST_REPORT.md for exact artifact hash and build history. Schema is version 3 (non-destructive migrations), backup format 2 with format 1 compatibility. Recurrence/subtasks implemented after first native success. Do not reinitialize the project.

No device QA is authorized yet. Next: obtain explicit permission for physical-device install/launch/QA on the concrete debug artifact; meanwhile continue remaining implementation gaps from IMPLEMENTATION_PROGRESS.md. Do not treat debug artifact verification as visual/runtime/Play acceptance.
