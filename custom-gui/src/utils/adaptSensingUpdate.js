/**
 * Transforms a raw SensingUpdate frame from the Rust sensing-server
 * into the normalized shape our React components expect.
 *
 * Server sends:
 *   { type, timestamp, source, tick, nodes[], features{}, classification{},
 *     signal_field{}, vital_signs?, bssid_count?, persons?, estimated_persons?, ... }
 *
 * Frontend expects:
 *   { timestamp, node_id, source, presence, confidence, motion_level,
 *     rssi_summary: { mean_dbm, variance, visible_aps },
 *     capabilities: ["presence","motion"], tick }
 */
export function adaptSensingUpdate(raw) {
  // Pass-through if it already has the flat shape (future-proof)
  if (raw.rssi_summary && raw.confidence !== undefined) return raw;

  // Skip non-sensing messages (e.g. {"type":"connected"})
  if (!raw.classification && !raw.features) return null;

  const classification = raw.classification || {};
  const features = raw.features || {};
  const firstNode = raw.nodes?.[0];

  return {
    timestamp: raw.timestamp,
    node_id: `macbook-local`,
    source: raw.source || 'macos',
    tick: raw.tick,

    // Core presence/motion from classification
    presence: classification.presence ?? null,
    confidence: classification.confidence ?? null,
    motion_level: classification.motion_level || 'UNKNOWN',

    // Signal stats from features + nodes
    rssi_summary: {
      mean_dbm: features.mean_rssi ?? firstNode?.rssi_dbm ?? null,
      variance: features.variance ?? 0,
      visible_aps: raw.bssid_count ?? raw.nodes?.length ?? 0,
    },

    // Only expose real capabilities — never claim vitals or pose
    capabilities: ['presence', 'signal_activity'],

    // Extra metadata (not rendered directly, useful for debugging)
    signal_quality_score: raw.signal_quality_score,
    quality_verdict: raw.quality_verdict,
    estimated_persons: raw.estimated_persons,
  };
}
