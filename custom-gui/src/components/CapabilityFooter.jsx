import React from 'react';
import './CapabilityFooter.css';

const ALL_CAPS = ['presence', 'signal_activity', 'vitals', 'pose'];

/**
 * Persistent footer showing sensing mode, active capabilities, and hardware notice.
 * Capability-gated: badges are green for supported features, grey+strikethrough for unsupported.
 */
export default function CapabilityFooter({ data }) {
  const serverCaps = data?.capabilities || [];

  return (
    <footer className="capability-footer" id="capability-footer">
      <div className="capability-footer__text">
        <span className="capability-footer__highlight">Sensing Mode:</span> RSSI-only (macOS CoreWLAN)
        <span className="capability-footer__sep">·</span>
        <span className="capability-footer__highlight">Capabilities:</span>{' '}
        <span className="capability-footer__caps">
          {ALL_CAPS.map((cap) => {
            const active = serverCaps.includes(cap);
            return (
              <span
                key={cap}
                className={`capability-footer__cap-badge capability-footer__cap-badge--${active ? 'active' : 'inactive'}`}
              >
                {active ? '✓' : '✗'} {cap}
              </span>
            );
          })}
        </span>
        <span className="capability-footer__sep">·</span>
        Vitals and pose require CSI hardware (ESP32-S3)
      </div>
    </footer>
  );
}
