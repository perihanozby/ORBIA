# Data Safety review — 2026-11-30

Draft for owner review in Play Console, not submitted. Applies to `com.asteriagod.orbia` 1.0.0/code 2, release variant only. Debug Metro network permissions must not be used to assess release behavior.

- No remote server, account, ads, analytics, crash reporting endpoint, location, contacts, microphone, camera or advertising ID integration.
- User-entered productivity data remains in private SQLite. No added SQLite encryption. Backup JSON is unencrypted.
- Optional notifications use Notifee/Android WorkManager. Release merged manifest has no INTERNET, exact alarm, overlay, foreground service or broad storage permission. Network-state permission alone does not enable transmission.
- Android document picker and Android share sheet only act following user choices. A selected cloud provider/recipient may receive a copy. Assess the user-initiated transfer exception against the final flows, not just the phrase “offline first.”
- Support opens a mailto link; an email the user sends is received at asterigod@gmail.com. Review this voluntary support processing separately, including message content and retention. No support message is sent automatically.
- Proposed app data collection/sharing answers: no automatic off-device collection/sharing by the application. Owner must review final SDK behavior and the exact Console questions before certifying “no data collected.” Do not claim encrypted backup or encrypted database.
- In-app delete-all has typed confirmation and a second confirmation. External backup copies remain and must be deleted separately. No account exists, so account deletion workflow does not apply.
- Privacy policy is prepared at `release/privacy/index.html`; it still needs a public, accessible HTTPS URL approved by the owner.

Official definitions and exceptions: https://support.google.com/googleplay/android-developer/answer/10787469 . Privacy policy: https://support.google.com/googleplay/android-developer/answer/10144311 . Recheck when submitting.
