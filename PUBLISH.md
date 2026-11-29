# Publish to GitHub

The folder next to this file is already clean: no `data/`, no `%APPDATA%` config, no downloads, no cache, no credentials.

## First publish
1. Install Git for Windows if `git --version` does not work.
2. On GitHub, create a **public** repository, e.g. `NovaTV`. Do not initialize it with a README/license if you upload this whole folder.
3. In this folder run:
   ```powershell
   git init
   git add .
   git commit -m "NovaTV v7.0"
   git remote add origin https://github.com/<your-user>/NovaTV.git
   git branch -M main
   git push -u origin main
   ```
4. Build the downloadable ZIP:
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File .\build-release.ps1
   ```
   Output: `dist\NovaTV-v7.0.zip`.
5. On GitHub: **Releases → Draft a new release**, tag `v7.0`, attach `NovaTV-v7.0.zip`, then publish.

Anyone with the public link can download the ZIP. Each user still enters their own Xtream URL/username/password on first launch; the app ships with no account.

## Future changes
1. Edit source normally.
2. Add a line to `CHANGELOG.md`.
3. Run `build-release.ps1` again to refresh the ZIP.
4. `git add -A && git commit -m "..." && git push`
5. Create a new release/tag with the updated ZIP.

## Security notes
- Never commit `data/`, `config.json`, `progress.json`, `downloads.json`, cache, HLS segments, or screenshots containing a real account.
- `.gitignore` excludes runtime data; `build-release.ps1` copies only a fixed allowlist.
- Unsigned `.ps1`/`.exe` files may trigger SmartScreen. Explain the launcher in the README; do not ask users to disable antivirus.
- If you later sign the script/binaries with a code-signing certificate, warnings are reduced further.
