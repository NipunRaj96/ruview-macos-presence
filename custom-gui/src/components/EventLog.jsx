import React, { useState, useEffect, useRef } from 'react';
import { MAX_EVENT_LOG_SIZE } from '../utils/constants';
import './EventLog.css';

/**
 * Scrollable chronological event log tracking presence flips and signal activity changes.
 * Keeps the last 50 events and auto-scrolls to the newest entry.
 */
export default function EventLog({ data }) {
  const [events, setEvents] = useState([]);
  const listRef = useRef(null);
  const prevRef = useRef({ presence: null, motion: null });

  useEffect(() => {
    if (!data) return;

    const ts = data.timestamp || new Date().toISOString();
    const now = new Date(ts);
    const timeStr = now.toLocaleTimeString('en-US', { hour12: false });
    const newEvents = [];

    // Detect presence change
    const currentPresence = data.presence;
    if (prevRef.current.presence !== null && currentPresence !== prevRef.current.presence) {
      newEvents.push({
        id: `p-${Date.now()}`,
        type: currentPresence ? 'presence' : 'away',
        message: currentPresence ? 'Presence detected — someone is here' : 'Presence lost — area is empty',
        time: timeStr,
      });
    }
    prevRef.current.presence = currentPresence;

    // Detect signal activity change
    const currentMotion = data.motion_level;
    if (prevRef.current.motion !== null && currentMotion !== prevRef.current.motion) {
      newEvents.push({
        id: `m-${Date.now()}`,
        type: 'signal',
        message: `Signal activity changed: ${prevRef.current.motion} → ${currentMotion}`,
        time: timeStr,
      });
    }
    prevRef.current.motion = currentMotion;

    if (newEvents.length > 0) {
      setEvents((prev) => {
        const combined = [...prev, ...newEvents];
        return combined.length > MAX_EVENT_LOG_SIZE
          ? combined.slice(-MAX_EVENT_LOG_SIZE)
          : combined;
      });
    }
  }, [data]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [events]);

  return (
    <div className="event-log glass-card" id="event-log">
      <div className="event-log__title">Event Log</div>

      {events.length === 0 ? (
        <div className="event-log__empty">No events yet — watching for changes…</div>
      ) : (
        <div className="event-log__list" ref={listRef}>
          {events.map((evt) => (
            <div className="event-log__item" key={evt.id}>
              <span className={`event-log__dot event-log__dot--${evt.type}`} />
              <div className="event-log__content">
                <div className="event-log__message">{evt.message}</div>
                <div className="event-log__time">{evt.time}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
