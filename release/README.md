# ORBIA store preparation

Publisher: **asteriagod**. Android application ID: **com.asteriagod.orbia**. ORBIA support: **asterigod@gmail.com**. Version 1.0.0, code 2. Package/name availability must still be confirmed in Play Console.

- `store/listing-en.json`, `store/listing-tr.json`: store copy; verify against final device behavior before upload.
- `store/icon-512.png`: original Play icon.
- `store/feature-en-1024x500.png`, `store/feature-tr-1024x500.png`: original opaque RGB feature graphics.
- `privacy/index.html`: bilingual policy prepared for owner-approved public hosting. This local file is not a public URL.
- Actual screenshots are intentionally pending; never substitute marketing artwork or a screenshot of another package for current app evidence.

Artifacts generated outside version control:

- `android/app/build/outputs/bundle/release/app-release.aab`: production variant, **unsigned** until separately approved owner credentials are supplied.
- `android/app/build/outputs/apk/qaRelease/app-qaRelease.apk`: optimized non-debuggable QA variant, **public debug key** only. Do not upload to Play.
- Mapping: `android/app/build/outputs/mapping/release/mapping.txt`. Retain the exact mapping/source map/native symbols with each signed release.

Build with `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/build-android.ps1 -Target bundle -RunLint`. For authorized device QA use `-Target qa`. These commands do not publish. Do not create production credentials without explicit separate approval.

Release gates and actual evidence: `docs/GOOGLE_PLAY_RELEASE.md`, `docs/TEST_REPORT.md`, `docs/PERSONAL_ACCOUNT_TEST_PLAN.md`, `docs/DATA_SAFETY_DRAFT.md`. The existing legacy package and its data must remain; migration is user-controlled backup/import (see `docs/APPLICATION_ID_MIGRATION.md`).
