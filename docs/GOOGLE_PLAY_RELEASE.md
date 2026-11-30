# Google Play release checkpoint — 2026-11-30

Publisher asteriagod, personal account; applicationId com.asteriagod.orbia (availability must be confirmed in Console), version1.0.0/code2, ORBIA support asterigod@gmail.com. Do not copy private account address/phone into the repository.

Target API36 meets the current new-phone-app requirement effective 2026-08-31; compile37/min24. Verified official policy: https://support.google.com/googleplay/android-developer/answer/11926878 . Two-ABI release AAB builds; bundletool and ELF structural checks run. These are not device 16KB runtime verification or approval by Play.

Release uses R8/resource shrinking, no INTERNET or cleartext networking, explicit automatic-backup/device-transfer exclusions and symbol tables. qaRelease is non-debuggable but signed with the existing public debug key for owner-authorized device QA; never upload it. Production AAB remains unsigned. To configure owner-approved upload signing, supply all four ORBIA_UPLOAD_STORE_FILE / ORBIA_UPLOAD_STORE_PASSWORD / ORBIA_UPLOAD_KEY_ALIAS / ORBIA_UPLOAD_KEY_PASSWORD environment variables securely outside version control. No production credentials generated.

Prepared: original icon/feature graphics, TR/EN listings, local privacy HTML, Data Safety draft and personal-account test plan. Remaining: fix/verify all device regressions, native file/reminder/lifecycle/a11y/performance QA, current app screenshots, public active policy URL, account-specific testing/production access, package/name availability, content rating/audience/ads declarations, secure approved signing, signed-AAB validation and owner publication approval.

For personal accounts created after 2023-11-13, current rule is 12 continuously opted-in testers for14 days before production-access application: https://support.google.com/googleplay/android-developer/answer/14151465 . Account creation date/access remains unknown from supplied account settings. Policy URL required: https://support.google.com/googleplay/android-developer/answer/10144311 . Native page-size guidance: https://developer.android.com/guide/practices/page-sizes .

No Play upload or publication performed. Current test/artifact evidence is in TEST_REPORT.md.

## Historical release notes

﻿# Google Play release preparation

Not ready for submission. Recheck requirements at release time.

Verified 2026-11-14: new phone apps/updates require target API 36 from August 31, 2026. Native template targets 36 and compiles with 37. Source: https://support.google.com/googleplay/android-developer/answer/11926878 .

Native libraries must support 16 KB pages; verify ELF LOAD/RELRO and ZIP alignment for all ABI libraries, including SQLite and Hermes. Do not assume template choice proves compliance. Source: https://developer.android.com/guide/practices/page-sizes .

Remaining release gates:
- Confirm owned globally unique app ID and ORBIA name/trademark clearance before publication.
- Approved signing and credential custody plan; no production key generated. Release signing intentionally unconfigured. Future AAB command: gradlew.bat -p android bundleRelease (not run).
- Original adaptive launcher icon and Android splash; current assets are template assets.
- Privacy policy accurately describing on-device SQLite, export files, permissions, retention/deletion and actual SDK behavior. No encryption claim without implementation.
- Data Safety declaration derived from final dependency/network audit; offline-first alone does not establish the correct declaration.
- Permission/reminder handling, process-death recovery, backup validation, accessibility and performance verification.
- Authorized physical-device QA and Play testing/account-specific requirements reviewed in the actual console.
- Signed AAB validation, versioning, mapping/symbol retention, content rating and store assets.

No app publication, production signing or physical-device install/launch is authorized.

Artifact checkpoint: ARM64 debug APK with embedded JS, debug signature and 16 KB structural checks passed; no 16 KB device runtime claim. Core body/button contrast pairs pass automated checks. English/Turkish current UI catalogs, native SQLite schema version 3 and backup format 2 are implemented. Remaining product and release gates are tracked in IMPLEMENTATION_PROGRESS.md and TEST_REPORT.md. Production signing and AAB validation remain outstanding.
