import React, { useState, useRef, useEffect } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { SIGNAL_ACTIVITY_LEVELS, SIGNAL_ACTIVITY_LABELS, SIGNAL_ACTIVITY_COLORS } from '../utils/constants';
import './SignalActivity.css';

const MAX_POINTS = 120; // 10 min at ~5s intervals

function activityToNumeric(level) {
  if (level == null) return 0;
  const key = String(level).toUpperCase();
  // Map server values to our scale
  if (key === 'PRESENT_STILL' || key === 'STILL') return SIGNAL_ACTIVITY_LEVELS.QUIET;
  if (key === 'ABSENT') return SIGNAL_ACTIVITY_LEVELS.QUIET;
  return SIGNAL_ACTIVITY_LEVELS[key] ?? 0;
}

function activityColor(level) {
  const key = String(level).toUpperCase();
  if (key === 'PRESENT_STILL' || key === 'STILL' || key === 'ABSENT') {
    return SIGNAL_ACTIVITY_COLORS.QUIET;
  }
  return SIGNAL_ACTIVITY_COLORS[key] || SIGNAL_ACTIVITY_COLORS.QUIET;
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div
      style={{
        background: 'rgba(18,18,26,0.92)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 8,
        padding: '8px 12px',
        fontSize: '0.75rem',
        color: '#f0f0f5',
      }}
    >
      <div style={{ fontWeight: 600 }}>{SIGNAL_ACTIVITY_LABELS[d.value] || d.level}</div>
      <div style={{ color: '#8888a4', marginTop: 2 }}>{d.time}</div>
    </div>
  );
}

/**
 * Rolling area chart of RSSI signal activity over the last 10 minutes.
 * NOTE: This reflects signal variance patterns, not confirmed physical motion.
 */
export default function SignalActivity({ data }) {
  const [history, setHistory] = useState([]);
  const prevTimestampRef = useRef(null);

  useEffect(() => {
    if (!data?.motion_level) return;

    const ts = data.timestamp || new Date().toISOString();
    if (ts === prevTimestampRef.current) return;
    prevTimestampRef.current = ts;

    const now = new Date(ts);
    const timeStr = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

    setHistory((prev) => {
      const next = [
        ...prev,
        {
          time: timeStr,
          value: activityToNumeric(data.motion_level),
          level: data.motion_level,
        },
      ];
      return next.length > MAX_POINTS ? next.slice(-MAX_POINTS) : next;
    });
  }, [data]);

  const currentLevel = data?.motion_level || 'QUIET';
  const currentColor = activityColor(currentLevel);

  return (
    <div className="signal-activity glass-card" id="signal-activity">
      <div className="signal-activity__header">
        <span className="signal-activity__title">Signal Activity</span>
        <div className="signal-activity__current">
          <span
            className="signal-activity__level-dot"
            style={{ background: currentColor }}
          />
          <span
            className="signal-activity__level-label"
            style={{ color: currentColor }}
          >
            {currentLevel}
          </span>
        </div>
      </div>

      <div className="signal-activity__caption">
        Reflects RSSI signal variance, not confirmed physical motion.
        On laptop RSSI-only hardware, still-vs-moving cannot be reliably
        distinguished — this requires CSI hardware (ESP32-S3).
      </div>

      {history.length === 0 ? (
        <div className="signal-activity__empty">Collecting data…</div>
      ) : (
        <div className="signal-activity__chart">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="signalGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor={currentColor} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={currentColor} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 10 }}
                interval="preserveStartEnd"
                minTickGap={40}
              />
              <YAxis
                domain={[0, 4]}
                ticks={[0, 1, 2, 3, 4]}
                tickFormatter={(v) => SIGNAL_ACTIVITY_LABELS[v]?.[0] || v}
                tick={{ fontSize: 10 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="stepAfter"
                dataKey="value"
                stroke={currentColor}
                strokeWidth={2}
                fill="url(#signalGrad)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
