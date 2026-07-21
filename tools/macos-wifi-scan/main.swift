import Foundation
import CoreWLAN

/// macOS WiFi scanner using CoreWLAN framework.
/// Outputs JSON lines to stdout — one line per visible AP.
///
/// Expected output format (per Rust adapter `macos_scanner.rs`):
/// {"ssid":"MyNetwork","bssid":"aa:bb:cc:dd:ee:ff","rssi":-52,"noise":-90,"channel":36,"band":"5GHz"}
///
/// Usage:
///   mac_wifi --scan-once     # single scan, output JSON lines, exit
///   mac_wifi --probe         # same as --scan-once (alias)

func main() {
    let args = CommandLine.arguments
    
    // Only support single-shot scan mode (what the Rust adapter calls)
    let scanOnce = args.contains("--scan-once") || args.contains("--probe")
    
    guard let client = CWWiFiClient.shared().interface() else {
        fputs("{\"error\": \"No WiFi interface found\"}\n", stderr)
        exit(1)
    }
    
    if scanOnce {
        performScan(interface: client)
    } else {
        // Default: continuous mode at ~2s interval
        while true {
            performScan(interface: client)
            Thread.sleep(forTimeInterval: 2.0)
        }
    }
}

func performScan(interface: CWInterface) {
    // Flush stdout to prevent buffering issues
    setbuf(stdout, nil)
    
    do {
        // scanForNetworks scans ALL visible networks (not just the connected one)
        let networks = try interface.scanForNetworks(withSSID: nil)
        
        for network in networks {
            let ssid = network.ssid ?? ""
            let bssid = network.bssid ?? "00:00:00:00:00:00"
            let rssi = network.rssiValue
            let noise = network.noiseMeasurement
            let channel = network.wlanChannel?.channelNumber ?? 0
            
            // Determine band from channel
            let band: String
            if let wlanChannel = network.wlanChannel {
                switch wlanChannel.channelBand {
                case .band2GHz:
                    band = "2.4GHz"
                case .band5GHz:
                    band = "5GHz"
                case .band6GHz:
                    band = "6GHz"
                @unknown default:
                    band = "unknown"
                }
            } else {
                band = "unknown"
            }
            
            // PHY mode string
            let phyMode: String
            if let wlanChannel = network.wlanChannel {
                switch wlanChannel.channelWidth {
                case .width20MHz:
                    phyMode = "HT20"
                case .width40MHz:
                    phyMode = "HT40"
                case .width80MHz:
                    phyMode = "VHT80"
                case .width160MHz:
                    phyMode = "VHT160"
                @unknown default:
                    phyMode = "unknown"
                }
            } else {
                phyMode = "unknown"
            }
            
            // Emit JSON line — must match format expected by macos_scanner.rs
            // Required fields: ssid, bssid, rssi, noise, channel, band
            let json = "{\"ssid\":\"\(escapeJSON(ssid))\",\"bssid\":\"\(bssid)\",\"rssi\":\(rssi),\"noise\":\(noise),\"channel\":\(channel),\"band\":\"\(band)\",\"phy_mode\":\"\(phyMode)\"}"
            print(json)
        }
        
        if networks.isEmpty {
            fputs("Warning: scan returned 0 networks. Check Location Services permissions.\n", stderr)
        }
    } catch {
        fputs("{\"error\": \"\(error.localizedDescription)\"}\n", stderr)
        exit(2)
    }
}

/// Escape special characters for JSON string values.
func escapeJSON(_ str: String) -> String {
    return str
        .replacingOccurrences(of: "\\", with: "\\\\")
        .replacingOccurrences(of: "\"", with: "\\\"")
        .replacingOccurrences(of: "\n", with: "\\n")
        .replacingOccurrences(of: "\r", with: "\\r")
        .replacingOccurrences(of: "\t", with: "\\t")
}

main()
