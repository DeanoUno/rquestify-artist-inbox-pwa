export type EventType = "request" | "tip" | "note";

export type InboxEvent = {
  eventId: string;
  artistId: string;
  type: EventType;
  ts: string;
  payload: Record<string, any>;
};

function id(s: string) {
  return `evt_${Date.now()}_${Math.random().toString(16).slice(2,6)}_${s}`;
}

export function getMockEvents(artistId: string): InboxEvent[] {
  const now = Date.now();

  const events: InboxEvent[] = [
    {
      eventId: id("req"),
      artistId,
      type: "request",
      ts: new Date(now - 30000).toISOString(),
      payload: {
        song: "Brandi (Nancy Version)",
        fromName: "Nancy",
        note: "Do the parody!"
      }
    },
    {
      eventId: id("tip"),
      artistId,
      type: "tip",
      ts: new Date(now - 18000).toISOString(),
      payload: {
        amount: 10,
        method: "venmo",
        fromName: "Anonymous"
      }
    },
    {
      eventId: id("note"),
      artistId,
      type: "note",
      ts: new Date(now - 10000).toISOString(),
      payload: {
        note: "You guys sounded amazing tonight!"
      }
    }
  ];

  return events.sort((a, b) => (a.ts < b.ts ? 1 : -1));
}
