# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.1.0] - 2026-12-05

### Changed
- Sunrise and sunset moved next to the time (left of the hours, right of the minutes) and are much larger (32 px), with plain up/down arrows.
- UV index and humidity have their own, larger row under the weather.
- Next alarm time is larger and shown in two lines: hour above, minutes below.
- Date is larger (32 px), shown as `5.12.2026` in one row with sunrise and sunset; the weekday name was removed.
- Tap zones follow the new layout (separate zones for sunrise and sunset).

### Fixed
- The year in the date was cut off on the watch (`5.12.20`).
- Humidity `100%` overlapped the sunrise time.

## [1.0.0] - 2026-12-05

### Added
- Trail watch face for Amazfit T-Rex 2 in two variants: **colour** and **monochrome**.
- Large bold HH:MM time; seconds shown on a 60-tick bezel, the current tick grows 25% and changes colour.
- Air pressure, weather icon and temperature, UV index, humidity, sunrise and sunset.
- Steps, distance (km), heart rate, altitude, battery, moon phase, alarm indicator with next alarm time.
- Date in Polish (`SOBOTA 5.12.2026`).
- Tap zones: hours → alarm, minutes → timer, date → calendar, and each data field opens its app.
- Night mode (22:00–06:00): a wake-up shows only time and date; one tap shows the full face.
- Battery-friendly design for AMOLED: black background, thin outlines, seconds only while the screen is on.
- One-click installers for Windows, macOS and Linux.
- Asset generator, simulator-based tests, preview renderer and CI.

[Unreleased]: https://github.com/htomasz/trex-2-trial/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/htomasz/trex-2-trial/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/htomasz/trex-2-trial/releases/tag/v1.0.0
