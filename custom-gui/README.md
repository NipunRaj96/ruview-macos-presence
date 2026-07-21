# RuView Custom GUI

Premium dark-theme dashboard for the RuView WiFi presence sensing system.  
Built with **React 18 + Vite + Recharts**.

---

## Quick Start

```bash
cd custom-gui
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

> The dashboard expects the Rust sensing server to be running:
> - **WebSocket:** `ws://localhost:8765/ws/sensing`
> - **HTTP API:** `http://localhost:8080`

---

## Architecture

```
src/
├── main.jsx                    # React 18 createRoot entry
├── App.jsx / App.css           # Layout grid assembling all panels
├── index.css                   # Design tokens, glassmorphism, dark theme
├── hooks/
│   └── useWebSocket.js         # Auto-reconnect hook (exp. backoff 1s→30s)
├── utils/
│   └── constants.js            # Endpoints, thresholds, motion mappings
└── components/
    ├── ConnectionStatus.jsx    # Top bar: connection dot, retry count, time
    ├── PresenceBadge.jsx       # Central presence indicator with confidence
    ├── MotionTimeline.jsx      # Recharts rolling 10-min area chart
    ├── SignalPanel.jsx         # RSSI gauge, AP count, variance
    ├── EventLog.jsx            # Scrollable state-change log (last 50)
    └── CapabilityFooter.jsx    # Sensing mode + capability badges
```

---

## Capability Scope

### ✅ What's Real (RSSI-only via macOS CoreWLAN)

| Feature       | Source                          | Notes                                                        |
| ------------- | ------------------------------- | ------------------------------------------------------------ |
| **Presence**  | RSSI variance + AP correlation  | Binary present/away with confidence %                        |
| **Motion**    | RSSI fluctuation analysis       | 5 levels: STILL → LOW → MODERATE → ACTIVE → HIGH            |
| **Signal**    | Raw scan data                   | Mean dBm, variance, visible AP count                         |

### ❌ What Requires CSI Hardware (ESP32-S3)

| Feature           | Why Unavailable                                              |
| ----------------- | ------------------------------------------------------------ |
| **Vitals**        | Breathing/heart rate detection requires CSI subcarrier data  |
| **Pose**          | Body position estimation requires CSI amplitude patterns     |
| **Fine-grained**  | Room-level localization requires multiple CSI nodes          |

### ⚠️ Known Limitations

- **BSSIDs are redacted** — macOS CoreWLAN returns `00:00:00:00:00:00` for all access points. This is expected Apple privacy behavior.
- **Scan interval** — macOS limits WiFi scans to ~5 second intervals.
- **No promiscuous mode** — macOS doesn't expose raw 802.11 frames without a monitor-mode adapter.

---

## WebSocket Data Shape

The server sends JSON frames over `ws://localhost:8765/ws/sensing`:

```json
{
  "timestamp": "2025-07-13T14:30:00Z",
  "node_id": "macbook-local",
  "source": "macos",
  "presence": true,
  "confidence": 0.82,
  "motion_level": "ACTIVE",
  "rssi_summary": {
    "mean_dbm": -48.2,
    "variance": 0.41,
    "visible_aps": 9
  },
  "capabilities": ["presence", "motion"]
}
```

The dashboard is **resilient to missing fields** — any key can be absent and the UI degrades gracefully.

---

## Design

- **Theme:** Premium dark with glassmorphism
- **Font:** Inter (Google Fonts)
- **Colors:** Blue `#3b82f6`, Green `#10b981`, Amber `#f59e0b`, Red `#ef4444`
- **Effects:** Backdrop blur, gradient glows, pulse animations, smooth transitions
- **Responsive:** Collapses to single column below 768px

---

## License

Part of the RuView project. Internal use.
