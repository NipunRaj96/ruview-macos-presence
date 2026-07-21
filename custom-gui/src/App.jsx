import React from 'react';
import { useWebSocket } from './hooks/useWebSocket';
import ConnectionStatus from './components/ConnectionStatus';
import PresenceBadge from './components/PresenceBadge';
import SignalActivity from './components/SignalActivity';
import SignalPanel from './components/SignalPanel';
import EventLog from './components/EventLog';
import CapabilityFooter from './components/CapabilityFooter';
import './App.css';

/**
 * Root application component.
 * Assembles all dashboard panels and wires them to the WebSocket data stream.
 * Capability-gated: only renders components for features the server reports.
 */
export default function App() {
  const { data, connectionState, reconnectAttempts, lastUpdate } = useWebSocket();

  const capabilities = data?.capabilities || [];
  const hasPresence       = capabilities.length === 0 || capabilities.includes('presence');
  const hasSignalActivity = capabilities.length === 0 || capabilities.includes('signal_activity');

  return (
    <div className="app">
      <ConnectionStatus
        connectionState={connectionState}
        reconnectAttempts={reconnectAttempts}
        lastUpdate={lastUpdate}
      />

      <main className="app__main">
        {/* Always show presence — it's the core feature */}
        {hasPresence && (
          <div className="app__presence">
            <PresenceBadge data={data} />
          </div>
        )}

        {/* Signal activity timeline — RSSI variance, not true motion */}
        {hasSignalActivity && (
          <div className="app__motion">
            <SignalActivity data={data} />
          </div>
        )}

        {/* Signal stats — always show since it's raw RSSI */}
        <div className="app__signal">
          <SignalPanel data={data} />
        </div>

        {/* Event log — always show */}
        <div className="app__events">
          <EventLog data={data} />
        </div>
      </main>

      <CapabilityFooter data={data} />
    </div>
  );
}
