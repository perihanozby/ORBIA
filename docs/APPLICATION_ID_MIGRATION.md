# Application identity migration — 2026-11-30

The owner requested `com.asteriagod.orbia`, following their existing `com.asteriagod.lumiblock` naming convention. The spelling is intentional. No LumiBlock/LumuBlock files or applications are modified.

New Play candidate: `com.asteriagod.orbia`. Previous development installation: `com.orbia.productivity`. Kotlin namespace remains `com.orbia`, so the launcher class remains `com.orbia.MainActivity`; it is independent of the store identifier.

Android treats the new ID as a different application with isolated storage. Installing the new candidate does **not** update, erase, copy or migrate the old package's data. Both can remain installed. Do not uninstall the old package or clear either package's data during migration.

Safe migration:

1. Keep the old application installed and export its complete backup through Data management. The old development app can share JSON; the new app accepts that text and legacy backup formats 1/2.
2. Save the backup privately. It contains unencrypted personal information; do not include it in Git or logs.
3. Install the new application and open Data management. Select the backup file or use the paste fallback.
4. Validate the preview and obtain the user's explicit restore confirmation before replacing any nonempty destination data.
5. Check task, goal, habit, note, focus and preference counts, then restart and verify persistence. Keep the original package and backup until the owner confirms migration.

No automatic cross-package file copy or destructive import is implemented. Before installation, ADB listed the legacy package; the final device enumeration listed only com.asteriagod.orbia and pm path returned no legacy path. No uninstall, pm clear, database deletion or migration command was issued by this agent; the reason for the external package-state change is not established. Do not claim legacy data was migrated or that the legacy installation still exists. Actual backup/import migration remains unverified and was not performed. Production upload signing credentials have not been generated. The new ID's availability must be checked in the owner's Play Console before publication; no public package-name lookup guarantees availability.

Launch command for the new package: `adb shell am start -W -n com.asteriagod.orbia/com.orbia.MainActivity`. Replacement installs must use `adb install -r` and never uninstall as a signature-conflict workaround.
