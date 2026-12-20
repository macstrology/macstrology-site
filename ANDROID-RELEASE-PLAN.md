# MACstrology Android release plan

- Android application ID: `com.macstrology.app`
- Initial app version: `1.0.0`
- Build pipeline: GitHub Actions workflow `.github/workflows/android-apk.yml`
- Run a test build from Actions using **Run workflow**. Tag pushes matching `v*` also build an APK.
- The first workflow produces a **debug APK** for installation testing only.
- Before distributing updateable public APK releases, create and securely back up one release keystore on the owner's computer. Never commit the keystore or passwords to this repository.
- Add GitHub Actions secrets for the Base64 keystore, keystore password, key alias, and key password, then update the workflow to sign release APKs with that same keystore for every release.
- Keep the same application ID and signing key for every version. Increase Android versionCode on each release; update versionName (for example 1.0.0, 1.0.1, 1.1.0).
- Publish signed APKs as GitHub Releases so friends can download the latest version.
