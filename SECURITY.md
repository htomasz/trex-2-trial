# Security policy

## Supported versions

Only the latest release gets fixes. Please update before reporting.

## What can go wrong

This is a watch face: it has no network access and stores no personal data on the watch
(only its own pressure and battery readings, used for the trend arrow and the battery estimate).
The installers download, into a private folder in your user profile (no administrator rights):

- **Node.js** from `nodejs.org`: a pinned version, checked against a SHA-256 sum stored in the installer
  before it is unpacked. A corrupted or tampered file is rejected and nothing is installed.
  Downloads use HTTPS only (TLS 1.2 or newer).
- **`@zeppos/zeus-cli`**, Zepp's official tool, at a pinned version from npm. It and every package it needs are listed in
  `install/zeus/package-lock.json` with a sha512 checksum; anything else is rejected (`npm ci`). No package runs its own
  install script.

The installers never use `sudo`/administrator rights, `eval`, or pipe downloads into a shell (checked by tests).

## How the repository is protected

- GitHub Actions are pinned to commit SHAs and run with read-only permissions by default. No workflow uses
  `pull_request_target` or `workflow_run`, none pastes pull-request text into a script, and `checkout` never
  keeps the token on disk.
- Releases are made in two jobs. The **build** job (npm, zeus-cli, Python) has a read-only token. The **publish**
  job, the only one that can sign and create a release, runs no packages and no code from the repository: it checks
  the built files against `SHA256SUMS.txt`, signs them and uploads them. Releases use no shared cache.
- npm packages never run install scripts here (`.npmrc`: `ignore-scripts=true`); every package in
  `package-lock.json` and `install/zeus/package-lock.json` comes from registry.npmjs.org with a sha512 checksum, and CI checks the registry signatures
  (`npm audit signatures`, and `tools/verify-signatures.mjs` for the packages of `zeus-cli`).
- Python packages are pinned with sha256 checksums (`pip install --require-hashes`).
- `zeus-cli` depends on old packages with known vulnerabilities; `overrides` in `install/zeus/package.json` replace them
  with fixed versions.
- Property-based tests (`test/fuzz.test.js`, fast-check) try hundreds of random inputs on the logic of the face and of
  Trail Pozycja.
- CodeQL scans JavaScript, Python and the workflows; OpenSSF Scorecard rates the setup.
- Pull requests get a dependency review that blocks new dependencies with high-severity advisories.
- Dependabot proposes monthly updates for npm, pip and GitHub Actions, only for versions that have been public
  for at least 7 days (a hijacked release is usually pulled within that time). Security fixes are not delayed.
- The installer CI job downloads the pinned Node.js on Linux, macOS and Windows and verifies its checksum.
- Photos in `docs/images/photos/` have no EXIF or XMP metadata (no location, phone model or time).
- Tests check all of the above, so a change that weakens it fails CI.

## Known limits

- Known vulnerabilities that have no fixed version yet and cannot be reached from this repository are listed, with the
  reason and an end date, in `tools/osv-scanner.toml`.
- `zeus-cli` is Zepp's own program: the checksums prove that it is the version we tested, not that it has no bugs.
- `tools/pin-node.mjs` trusts `SHASUMS256.txt` from nodejs.org over HTTPS. To check it more strongly, verify the
  file's GPG signature against the [Node.js release keys](https://github.com/nodejs/node#release-keys) before
  committing new sums.

## Reporting a vulnerability

Please **do not open a public issue**. Report it privately:
[Security → Report a vulnerability](https://github.com/htomasz/trex-2-trial/security/advisories/new).
You should get an answer within 7 days.

## Verifying a release

Every release lists SHA-256 checksums (`SHA256SUMS.txt`) and has a signed build provenance
attestation made by GitHub Actions (also a release file, `*.intoto.jsonl`, since 1.14.0). To check that a download was built from this repository:

```bash
gh attestation verify Trail-T-Rex2-X.Y.Z.zip -R htomasz/trex-2-trial
sha256sum -c SHA256SUMS.txt --ignore-missing
```
