# Architecture

This is a WiFi-based presence detection system running entirely on a MacBook. It uses the laptop's WiFi radio to scan nearby access points, analyzes RSSI (signal strength) fluctuations, and determines whether someone is in the room.

## Data Flow

```mermaid
flowchart LR
    A["macOS WiFi Radio (CoreWLAN)"] --> B["Swift helper (mac_wifi)"]
    B --> C["Rust Sensing Server"]
    C --> D["WebSocket (ws://127.0.0.1:3001)"]
    D --> E["React Dashboard"]
    C --> F["REST API (http://127.0.0.1:3000)"]
```

## Components

- **WiFi Scanner**: Swift helper using Apple's CoreWLAN framework. Scans all visible APs, returns RSSI, SSID, channel. Note: macOS Sonoma+ redacts real BSSIDs.
- **Sensing Server**: Rust binary (Axum + Tokio). Runs WiFi scan every 500ms, feeds RSSI into variance analysis, classifier outputs presence/absent. Broadcasts JSON over WebSocket.
- **React Dashboard**: Vite + React 18 + Recharts. Shows presence badge, signal activity timeline, RSSI statistics, event log. Connects via WebSocket with exponential backoff reconnect.
- **Data Adapter**: JavaScript normalization layer that bridges the server's nested SensingUpdate struct into the flat shape React components expect. Strips vitals/pose data that the server emits from heuristics but cannot be trusted on RSSI-only hardware.

## Out of Scope / Excluded

The following upstream RuView features require specialized hardware and are not included in this RSSI-only macOS implementation:
- **CSI processing**: Requires specialized Wi-Fi chips supporting raw Channel State Information extraction.
- **ESP32 integration**: Hardware radar/sensing microcontrollers.
- **Vitals / Pose estimation**: Fine-grained respiration, heart rate, or body pose tracking.
