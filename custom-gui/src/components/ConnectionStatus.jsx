import React from 'react';
import './ConnectionStatus.css';

/**
 * Top navigation bar showing connection health, branding, and timing.
 */
export default function ConnectionStatus({ connectionState, reconnectAttempts, lastUpdate }) {
  const stateLabel = {
    connected:    'Connected',
    connecting:   'Connecting…',
    disconnected: 'Disconnected',
  }[connectionState] || 'Unknown';

  const dotClass = `connection-dot connection-dot--${connectionState}`;

  const timeStr = lastUpdate
    ? lastUpdate.toLocaleTimeString('en-US', { hour12: false })
    : '—';

  return (
    <header className="connection-bar" id="connection-status-bar">
      <div className="connection-bar__left">
        <span className="connection-bar__logo">RuView</span>
        <span className="connection-bar__divider" />
        <div className="connection-bar__status">
          <span className={dotClass} />
          <span>{stateLabel}</span>
        </div>
      </div>

      <div className="connection-bar__right">
        {reconnectAttempts > 0 && connectionState !== 'connected' && (
          <span className="connection-bar__reconnect">
            Retry #{reconnectAttempts}
          </span>
        )}
        <span className="connection-bar__time" title="Last data received">
          {timeStr}
        </span>
      </div>
    </header>
  );
}
