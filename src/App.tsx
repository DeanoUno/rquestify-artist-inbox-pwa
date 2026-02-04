import { useMemo, useState } from "react";
import { getMockEvents, type EventType } from "./lib/mockEvents";

function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  } catch {
    return iso;
  }
}

function typeColor(t: EventType) {
  switch (t) {
    case "request":
      return { dot: "var(--accent2)", label: "REQUEST" };
    case "tip":
      return { dot: "var(--good)", label: "TIP" };
    case "note":
      return { dot: "var(--warn)", label: "NOTE" };
    default:
      return { dot: "var(--info)", label: String(t).toUpperCase() };
  }
}

function prettyKey(k: string) {
  // fromName -> From name, song -> Song
  const spaced = k.replace(/([a-z])([A-Z])/g, "$1 $2");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function toDisplayValue(v: any) {
  if (v === null || v === undefined) return "";
  if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") return String(v);
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
}

export default function App() {
  // read artistId from URL; if missing, default to deanoUno and inject it into the URL
  const params = new URLSearchParams(window.location.search);
  let artistId = params.get("artistId");
  if (!artistId) {
    artistId = "deanouno";
    window.history.replaceState({}, "", `/?artistId=${encodeURIComponent(artistId)}`);
  }

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<EventType | "all">("all");

  const events = useMemo(() => getMockEvents(artistId!), [artistId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return events.filter((e) => {
      if (filter !== "all" && e.type !== filter) return false;

      if (!q) return true;

      // search in type + payload values
      const hay = [
        e.type,
        ...Object.entries(e.payload ?? {}).flatMap(([k, v]) => [k, toDisplayValue(v)]),
      ]
        .join(" ")
        .toLowerCase();

      return hay.includes(q);
    });
  }, [events, query, filter]);

  return (
    <div className="container">
      <div className="appShell">
        <div className="shellRow">
          <div>
            <h1 className="title">rQuestify Artist Inbox</h1>
            <p className="subtitle">Installable inbox/feed for rQuestify events</p>
          </div>

          <div className="pill" title="Current artistId">
            <span className="pillDot" />
            <span>
              <strong>Artist:</strong> {artistId}
            </span>
          </div>
        </div>

        <div className="toolbar">
          <input
            className="input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events (song, name, note, amount...)"
            inputMode="search"
          />
          <select className="select" value={filter} onChange={(e) => setFilter(e.target.value as any)}>
            <option value="all">All</option>
            <option value="request">Requests</option>
            <option value="tip">Tips</option>
            <option value="note">Notes</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty">
          Nothing matches your search yet.
          <br />
          Try clearing the search box, or set the filter back to “All”.
        </div>
      ) : (
        <div className="stack">
          {filtered.map((e) => {
            const meta = typeColor(e.type);
            const entries = Object.entries(e.payload ?? {}).filter(([, v]) => v !== undefined);

            return (
              <div className="card" key={e.eventId}>
                <div className="cardHead">
                  <div className="badge">
                    <span className="badgeDot" style={{ background: meta.dot }} />
                    {meta.label}
                  </div>

                  <div className="time">{formatTime(e.ts)}</div>
                </div>

                <div className="cardBody">
                  <div className="kv">
                    {entries.map(([k, v]) => (
                      <div key={k} style={{ display: "contents" }}>
                        <div className="k">{prettyKey(k)}</div>
                        <div className="v">{toDisplayValue(v)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
