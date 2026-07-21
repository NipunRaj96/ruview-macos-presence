# Changelog

## 2026-07-21

### Honesty Fixes (Part 1)

- **Renamed "Motion Timeline" → "Signal Activity"** across the entire dashboard.
  The RSSI variance data was previously labeled as "motion detection," but
  extensive physical testing showed the classifier only ever produced two
  states (`present_still` and `absent`) — it never detected actual movement.
  The component, constants, event log messages, and capability identifiers
  now use "Signal Activity" to accurately reflect that RSSI variance is a
  signal-level indicator, not a motion detector.
  - `MotionTimeline.jsx` → `SignalActivity.jsx` (renamed + rewritten)
  - `MotionTimeline.css` → `SignalActivity.css` (renamed)
  - `constants.js`: `MOTION_*` exports → `SIGNAL_ACTIVITY_*`
  - `EventLog.jsx`: "Motion changed" → "Signal activity changed"
  - `CapabilityFooter.jsx`: capability `motion` → `signal_activity`
  - `adaptSensingUpdate.js`: capabilities array updated
  - Added tooltip on Signal Activity chart explaining the limitation

- **Replaced misleading confidence percentage with 3-tier signal strength.**
  Testing showed confidence stayed flat at ~84–85% (σ=0.003) regardless of
  presence state. The precise decimal was removed from the main presence
  badge and replaced with a coarse Strong/Moderate/Weak label based on
  RSSI variance distance to the detection threshold. The raw confidence
  value is now shown in the Signal Statistics panel as a diagnostic with
  a caption explaining it's a fixed-weight heuristic, not calibrated
  certainty.
  - `PresenceBadge.jsx`: confidence % → signal strength tier
  - `SignalPanel.jsx`: added classifier confidence as diagnostic field
  - `constants.js`: added `PRESENCE_VARIANCE_THRESHOLD`, `SIGNAL_STRENGTH_*`

### Repository Prep (Parts 2–3)

- Added `docs/ARCHITECTURE.md` — system architecture overview
- Added `docs/KNOWN_LIMITATIONS.md` — honest limitations documentation
- Added `.gitignore` for public repo
- Added `.env.example` with placeholder values
- Added `scripts/start.sh` convenience launcher
- Removed test artifacts from committed files (`test-part1.mjs`)
- Security audit: confirmed no hardcoded secrets, absolute paths, real
  SSIDs/BSSIDs, or CORS wildcards. Server binds to localhost by default.
