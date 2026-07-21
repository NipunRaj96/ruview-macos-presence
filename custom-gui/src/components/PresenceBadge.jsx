import React from 'react';
import {
  PRESENCE_VARIANCE_THRESHOLD,
  SIGNAL_STRENGTH_HIGH,
  SIGNAL_STRENGTH_LOW,
} from '../utils/constants';
import './PresenceBadge.css';

/**
 * Derives a 3-tier signal strength label from RSSI variance distance
 * to the presence threshold. This replaces the old flat confidence %
 * which testing showed was non-discriminating (σ=0.003).
 */
function signalStrengthTier(variance) {
  if (variance == null) return { label: '—', tier: 'unknown' };
  if (variance >= SIGNAL_STRENGTH_HIGH) return { label: 'Strong', tier: 'high' };
  if (variance >= PRESENCE_VARIANCE_THRESHOLD) return { label: 'Moderate', tier: 'medium' };
  if (variance >= SIGNAL_STRENGTH_LOW) return { label: 'Weak', tier: 'low' };
  return { label: 'Minimal', tier: 'low' };
}

/**
 * Central presence indicator with icon, label, and signal strength tier.
 * The raw classifier confidence (which is effectively flat) has been moved
 * to the SignalPanel diagnostics section.
 */
export default function PresenceBadge({ data }) {
  const presence = data?.presence;
  const variance = data?.rssi_summary?.variance;

  let state, icon, label;

  if (data == null) {
    state = 'offline';
    icon  = '📡';
    label = 'Waiting for Data';
  } else if (presence === true) {
    state = 'present';
    icon  = '🏠';
    label = 'Present';
  } else if (presence === false) {
    state = 'away';
    icon  = '🚪';
    label = 'Away';
  } else {
    state = 'uncertain';
    icon  = '❓';
    label = 'Uncertain';
  }

  const strength = signalStrengthTier(variance);

  return (
    <div className={`presence-badge glass-card presence-badge--${state}`} id="presence-badge">
      <div className="presence-badge__icon">{icon}</div>
      <div className="presence-badge__label">{label}</div>

      {data != null && (
        <>
          <div className={`presence-badge__signal-tier presence-badge__signal-tier--${strength.tier}`}>
            Signal: {strength.label}
          </div>
          <div className="presence-badge__signal-caption">
            Signal strength relative to detection threshold
          </div>
        </>
      )}
    </div>
  );
}
