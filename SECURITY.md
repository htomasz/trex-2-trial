# Security policy

## Supported versions

Only the latest release gets fixes. Please update before reporting.

## What can go wrong

This is a watch face: it has no network access and stores no personal data on the watch
(only its own pressure and battery readings, used for the trend arrow and the battery estimate).
The installers download Node.js from `nodejs.org` and a pinned version of the official
`@zeppos/zeus-cli` package from npm, into a private folder in your user profile.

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
