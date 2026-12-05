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
- **`@zeppos/zeus-cli`**, Zepp's official tool, at a pinned version from npm (npm checks package integrity).

The installers never use `sudo`/administrator rights, `eval`, or pipe downloads into a shell (checked by tests).

## How the repository is protected

- GitHub Actions are pinned to commit SHAs and run with read-only permissions by default.
- CodeQL scans JavaScript, Python and the workflows; OpenSSF Scorecard rates the setup.
- Pull requests get a dependency review that blocks new dependencies with high-severity advisories.
- Dependabot proposes monthly updates for npm, pip and GitHub Actions.
- The installer CI job downloads the pinned Node.js on Linux, macOS and Windows and verifies its checksum.

## Reporting a vulnerability

Please **do not open a public issue**. Report it privately:
[Security → Report a vulnerability](https://github.com/htomasz/trex-2-trial/security/advisories/new).
You should get an answer within 7 days.

## Verifying a release

Every release lists SHA-256 checksums (`SHA256SUMS.txt`) and has a signed build provenance
attestation made by GitHub Actions. To check that a download was built from this repository:

```bash
gh attestation verify Trail-T-Rex2-X.Y.Z.zip -R htomasz/trex-2-trial
sha256sum -c SHA256SUMS.txt --ignore-missing
```
