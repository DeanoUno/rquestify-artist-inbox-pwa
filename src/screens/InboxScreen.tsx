import { useMemo } from "react";
import { getMockEvents } from "../lib/mockEvents";

function useArtistId() {
  const p = new URLSearchParams(window.location.search);
  return (p.get("artistId") || "deanouno").toLowerCase();
}

export default function InboxScreen() {
  const artistId = useArtistId();
  const events = useMemo(() => getMockEvents(artistId), [artistId]);

  return (
    <div style={{ padding: 16, fontFamily: "system-ui", maxWidth: 960, margin: "0 auto" }}>
      <h1>rQuestify Artist Inbox</h1>
      <div style={{ opacity: 0.7, marginBottom: 16 }}>
        Artist: <b>DeanoUno</b> ({artistId})
      </div>

      {events.map((e) => (
        <div
          key={e.eventId}
          style={{
            border: "1px solid #ddd",
            borderRadius: 14,
            padding: 12,
            marginBottom: 10
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <b>{e.type.toUpperCase()}</b>
            <span style={{ fontSize: 12, opacity: 0.7 }}>
              {new Date(e.ts).toLocaleTimeString()}
            </span>
          </div>

          <pre style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>
            {JSON.stringify(e.payload, null, 2)}
          </pre>
        </div>
      ))}
    </div>
  );
}
