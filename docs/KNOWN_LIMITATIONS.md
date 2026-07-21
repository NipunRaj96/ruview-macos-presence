# Known Limitations

This document lists the known limitations of RuView macOS presence sensing when running on a MacBook with RSSI-only WiFi data (no CSI hardware).

## 1. Presence Detection Only, No True Motion

The system can detect whether someone is near the laptop but cannot distinguish sitting still from walking around. During extensive testing, the classifier only ever produced two states: `present_still` and `absent`. The 'Signal Activity' panel reflects RSSI variance patterns, not confirmed physical motion.

## 2. Confidence Score Is Not Calibrated

The classifier's confidence value stays nearly flat (~84-85%, σ=0.003) regardless of whether presence is true or false. It reflects a fixed-weight heuristic, not calibrated certainty. The dashboard displays a 3-tier signal strength indicator based on variance distance to threshold instead.

## 3. Single-Node Sensing

The system senses 'someone near this laptop,' not room-level or whole-home coverage. There is no multi-node triangulation or zone mapping.

## 4. macOS BSSID Redaction

Starting with macOS Sonoma, Apple redacts real WiFi MAC addresses (BSSIDs) for privacy. The scanner generates deterministic synthetic MACs instead. This does not affect RSSI-based presence detection but means raw BSSID values in logs are not real hardware addresses.

## 5. RSSI Noise Sensitivity

RSSI is inherently noisy. Environmental factors (door open/closed, microwave, other devices) can cause false presence/absence transitions. In testing with a closed door between laptop and router, the system achieved ~44% presence detection accuracy while the user was sitting still — with brief 'absent' flips lasting <5 seconds.

## 6. No Vitals, No Pose, No CSI

Heart rate, breathing rate, and 17-keypoint body pose estimation require Channel State Information (CSI) from specialized hardware like an ESP32-S3. These features are part of the upstream RuView project but are explicitly not available on MacBook hardware and are suppressed from the dashboard.

## 7. ~2 fps Effective Rate

The WiFi scanner runs at ~500ms intervals but macOS CoreWLAN scans introduce latency. Effective data rate is approximately 2-4 frames per second.
