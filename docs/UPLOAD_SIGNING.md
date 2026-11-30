# ORBIA upload signing and recovery

Owner explicitly approved the separate ORBIA key on 2026-11-30. No LumiBlock key was opened or modified.

- Keystore: `C:\Users\perih\.android\orbia-signing\orbia-upload.jks` (PKCS12 contents, RSA3072/SHA256withRSA, alias `orbia-upload`).
- Password: `password.dpapi` beside the keystore, encrypted for the current Windows user. Directory inheritance is disabled; only that user's SID and SYSTEM have access. No password or private key is in the repository, command arguments or reports.
- Public certificate SHA-256: `8B:73:41:5C:A8:34:3D:BB:1B:03:D7:84:E1:C8:63:A4:71:01:84:ED:95:08:6A:01:69:16:C2:F8:C6:67:3B:F8`.
- Rebuild signed AAB: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/manage-upload-signing.ps1 -Action Build`. Secrets are decrypted only into the build process environment and prior environment values are restored. Logs must never dump environment variables.
- Creation refuses an existing ORBIA signing directory; never rerun Create to replace a lost key or resolve a build failure. No global environment configuration is changed.

## Portable recovery (owner action required)

DPAPI ciphertext alone is not portable to a new Windows user/computer. Before production, connect protected offline backup storage and run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/manage-upload-signing.ps1 -Action ExportRecovery -RecoveryDestination E:\PrivateBackup\orbia-upload-recovery.p12
```

Choose an existing private destination directory and a **new** filename outside the repository. The script prompts locally twice for a strong recovery password (minimum20 characters), never prints it, exports the same private key to a separately password-protected PKCS12 file, and verifies that it can be opened. The original key is read only and never rewritten. The example drive is not presumed to exist; no backup is claimed until the owner performs and verifies this operation. Save the recovery password separately in a trusted password manager and keep two protected copies of the recovery keystore.

On a replacement computer, use the recovery keystore and its password via secure build/CI secret input. Compare the certificate fingerprint above using keytool before building. Validate a signed test AAB against the same fingerprint before relying on recovery. Never post passwords in chat or commit them. An offline backup export/recovery drill cannot be silently completed without an owner-chosen backup destination/password.

Enroll in Play App Signing when creating the app; distinguish this **upload** key from the Google-managed app signing key. Test installed APKs are still public-debug-key QA packages. An upload-signed AAB is not permission to publish. If an upload key is lost, follow the Play Console upload-key reset procedure; do not silently replace it or alter another app's signing key.
