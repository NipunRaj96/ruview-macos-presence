# RuView macOS Presence Sensing

A local-only, WiFi-based presence detection system running entirely on your MacBook hardware — no external sensors required.

> [!NOTE]
> This is a macOS-specific adaptation of the [RuView](https://github.com/ruvnet/RuView) project, focusing exclusively on what can be achieved using a standard MacBook's internal WiFi radio (RSSI-only).

---

## What this actually does

- **Detects presence using just your MacBook:** It determines if someone is in the room by analyzing fluctuations in ambient WiFi signals.
- **Zero extra hardware:** No ESP32s, no smart home hubs, no external sensors. It uses the WiFi chip already in your Mac.
- **100% Local and Private:** All signal processing happens on your machine. Nothing is sent to the cloud.
- **Privacy-first dashboard:** Includes a sleek, custom React dashboard that visualizes signal activity and presence state locally.
- **Honest reporting:** It explicitly separates actual presence detection from raw signal variance, acknowledging the limits of RSSI-only sensing.

*(Placeholder for Dashboard Screenshot)*
`![RuView Dashboard Screenshot](docs/assets/dashboard-screenshot.png)`

---

## How it works

WiFi signals bounce around the room between your router and your laptop. When a person walks into the room, their body (which is mostly water) absorbs and reflects those signals, creating tiny, rapid changes in the signal strength.

Under the hood:
1. A **Swift utility** (using Apple's CoreWLAN framework) rapidly scans all visible WiFi access points (~2 times per second).
2. A **Rust sensing server** ingests this raw RSSI (Received Signal Strength Indicator) data and calculates the statistical variance over time.
3. A **Classifier** looks for sudden spikes in variance that indicate a person altering the RF environment, outputting a "Present" or "Absent" state.
4. A **React dashboard** consumes this data via WebSockets to give you a real-time view of your environment's signal activity.

For more technical details, see the [Architecture Document](docs/ARCHITECTURE.md).

---

## Quick Start

You need a Mac, Rust, and Node.js installed.

1. **Clone the repository:**
   ```bash
   git clone https://github.com/NipunRaj96/ruview-macos-presence.git
   cd ruview-macos-presence
   ```

2. **Install frontend dependencies:**
   ```bash
   cd custom-gui
   npm install
   cd ..
   ```

3. **Start the system (Server + Dashboard):**
   ```bash
   ./scripts/start.sh
   ```
   *The first run will take a few minutes as `cargo` compiles the Rust backend. Once running, the dashboard will open automatically.*

---

## Limitations

Because this system relies solely on RSSI (signal strength) rather than CSI (Channel State Information), it has fundamental physical limitations:

- **No true motion distinction:** It detects presence, but cannot distinguish between someone sitting very still vs. walking around.
- **No vitals or pose:** Heart rate, breathing, and body pose estimation are physically impossible with standard MacBook WiFi hardware.
- **Noise sensitivity:** Opening a door or running a microwave can sometimes trigger false state changes.

Please read the full [Known Limitations](docs/KNOWN_LIMITATIONS.md) document before using this for anything critical.

---

## Why I built it this way

I wanted to see how far I could push standard, unmodified consumer hardware for environmental sensing. While the upstream RuView project uses specialized ESP32 hardware to extract rich CSI data (allowing for vital sign monitoring), I wanted a frictionless "zero-install" version that anyone with a Mac could run immediately. It's a demonstration of extracting meaningful insights from extremely noisy, low-resolution data.

---

## Credits & License

- **Core Engine:** This project is heavily based on and uses the core sensing engine from [rUv's RuView project](https://github.com/ruvnet/RuView).
- **License:** MIT License (see `LICENSE` file), carrying forward the original copyright to rUv.
- **Development:** The adaptation for macOS, testing, and custom dashboard were built in collaboration with an autonomous AI coding assistant.
