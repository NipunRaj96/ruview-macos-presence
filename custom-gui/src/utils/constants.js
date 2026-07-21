/* ── RuView Constants ─────────────────────────────────────── */

/** WebSocket endpoint for real-time sensing data */
export const WS_URL = 'ws://127.0.0.1:3001/ws/sensing';

/** HTTP endpoint for REST queries */
export const HTTP_URL = 'http://127.0.0.1:3000';

/* ── Confidence Thresholds ───────────────────────────────── */
export const CONFIDENCE_HIGH = 0.75;
export const CONFIDENCE_LOW  = 0.40;

/* ── Presence Variance Threshold ─────────────────────────── */
/**
 * Approximate RSSI variance threshold used by the classifier to
 * distinguish present from absent. Derived from empirical testing:
 * variance < ~6,000 → absent; variance > ~20,000 → present.
 */
export const PRESENCE_VARIANCE_THRESHOLD = 10000;
export const SIGNAL_STRENGTH_HIGH = 25000;  // variance well above threshold
export const SIGNAL_STRENGTH_LOW  = 5000;   // variance well below threshold

/* ── Signal Activity Level Mapping ───────────────────────── */
/**
 * NOTE: These levels reflect RSSI signal variance, NOT confirmed
 * physical motion. On laptop RSSI-only hardware, still-vs-moving
 * cannot be reliably distinguished — this requires CSI hardware.
 */
export const SIGNAL_ACTIVITY_LEVELS = {
  QUIET:    0,
  LOW:      1,
  MODERATE: 2,
  ELEVATED: 3,
  HIGH:     4,
};

export const SIGNAL_ACTIVITY_LABELS = ['Quiet', 'Low', 'Moderate', 'Elevated', 'High'];

export const SIGNAL_ACTIVITY_COLORS = {
  QUIET:    '#6366f1',
  LOW:      '#3b82f6',
  MODERATE: '#10b981',
  ELEVATED: '#f59e0b',
  HIGH:     '#ef4444',
};

/* ── WebSocket Reconnect Config ──────────────────────────── */
export const WS_INITIAL_DELAY   = 1000;
export const WS_MAX_DELAY       = 30000;
export const WS_BACKOFF_FACTOR  = 2;

/* ── UI Constants ────────────────────────────────────────── */
export const SIGNAL_HISTORY_WINDOW = 600; // 10 minutes in seconds
export const MAX_EVENT_LOG_SIZE    = 50;
