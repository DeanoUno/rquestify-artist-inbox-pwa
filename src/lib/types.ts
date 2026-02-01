export type EventType = "request" | "tip" | "note" | "system";

export type InboxEvent = {
  eventId: string;
  artistId: string;
  type: EventType;
  ts: string;
  gigId?: string;
  payload: Record<string, any>;
};
