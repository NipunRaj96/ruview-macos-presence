import React from 'react';
import './SignalPanel.css';

/**
 * Returns signal strength category and color based on mean RSSI.
 * Typical ranges: > -50 excellent, -50 to -60 good, -60 to -70 fair, < -70 weak
 */
function rssiStrength(dbm) {
  if (dbm == null) return { label: '—', cls: '', color: '#55556a', pct: 0 };
  if (dbm > -50)   return { label: 'Excellent', cls: 'signal-strength--excellent', color: '#10b981', pct: 90 };
  if (dbm > -60)   return { label: 'Good',      cls: 'signal-strength--good',      color: '#3b82f6', pct: 70 };
  if (dbm > -70)   return { label: 'Fair',       cls: 'signal-strength--fair',      color: '#f59e0b', pct: 50 };
  return              { label: 'Weak',       cls: 'signal-strength--weak',      color: '#ef4444', pct: 25 };
}

/**
 * Glass card displaying raw RSSI signal statistics and classifier diagnostics.
 */
export default function SignalPanel({ data }) {
  const rssi = data?.rssi_summary;
  const meanDbm   = rssi?.mean_dbm;
  const variance  = rssi?.variance;
  const apCount   = rssi?.visible_aps;
  const confidence = data?.confidence;

  const strength = rssiStrength(meanDbm);

  // Map dBm to 0-100 gauge (range -100 to -20)
  const gaugePct = meanDbm != null
    ? Math.max(0, Math.min(100, ((meanDbm + 100) / 80) * 100))
    : 0;

  return (
    <div className="signal-panel glass-card" id="signal-panel">
      <div className="signal-panel__title">Signal Statistics</div>

      <div className="signal-panel__grid">
        {/* Mean RSSI */}
        <div className="signal-stat signal-stat--full">
          <span className="signal-stat__label">Mean RSSI</span>
          <span className={`signal-stat__value ${strength.cls}`}>
            {meanDbm != null ? meanDbm.toFixed(1) : '—'}
            <span className="signal-stat__unit">dBm</span>
          </span>

          <div className="signal-gauge">
            <div className="signal-gauge__track">
              <div
                className="signal-gauge__fill"
                style={{ width: `${gaugePct}%`, background: strength.color }}
              />
            </div>
            <div className="signal-gauge__labels">
              <span>−100</span>
              <span>{strength.label}</span>
              <span>−20</span>
            </div>
          </div>
        </div>

        {/* Visible APs */}
        <div className="signal-stat">
          <span className="signal-stat__label">Visible APs</span>
          <span className="signal-stat__value" style={{ color: 'var(--blue)' }}>
            {apCount ?? '—'}
          </span>
        </div>

        {/* Variance */}
        <div className="signal-stat">
          <span className="signal-stat__label">Variance</span>
          <span className="signal-stat__value" style={{ color: 'var(--purple)' }}>
            {variance != null ? variance.toFixed(0) : '—'}
          </span>
        </div>

        {/* Classifier confidence — diagnostic only */}
        <div className="signal-stat signal-stat--full signal-stat--diagnostic">
          <span className="signal-stat__label">Classifier Confidence</span>
          <span className="signal-stat__value signal-stat__value--muted">
            {confidence != null ? (confidence * 100).toFixed(1) : '—'}
            <span className="signal-stat__unit">%</span>
          </span>
          <div className="signal-stat__caption">
            Fixed-weight heuristic — does not reflect calibrated certainty.
            This value stays nearly constant (~84–85%) regardless of actual
            presence state and should not be used for decision-making.
          </div>
        </div>
      </div>
    </div>
  );
}
