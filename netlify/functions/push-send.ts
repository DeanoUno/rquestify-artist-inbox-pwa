import type { Handler } from "@netlify/functions";
import { Client } from "pg";
import webpush from "web-push";

webpush.setVapidDetails(
  "mailto:duskduo@gmail.com",
  process.env.VAPID_PUBLIC_KEY || "",
  process.env.VAPID_PRIVATE_KEY || ""
);

type EventType = "request" | "tip" | "note";

function buildPayload(t: EventType, p: any) {
  // Minimal, readable banners
  if (t === "request") {
    const song = p?.song ? String(p.song) : "Song request";
    const from = p?.fromName ? String(p.fromName) : "Someone";
    const note = p?.note ? String(p.note) : "";
    return {
      title: `🎵 ${song}`,
      body: note ? `${from} — ${note}` : `${from}`,
    };
  }

  if (t === "tip") {
    const amt = p?.amount != null ? `$${p.amount}` : "Tip";
    const method = p?.method ? String(p.method) : "";
    const from = p?.fromName ? String(p.fromName) : "Someone";
    return {
      title: `💸 ${amt}${method ? ` • ${method}` : ""}`,
      body: `From: ${from}`,
    };
  }

  // note
  const from = p?.fromName ? String(p.fromName) : "Note";
  const note = p?.note ? String(p.note) : "";
  return {
    title: `📝 Note`,
    body: note ? `${from} — ${note}` : `${from}`,
  };
}

export const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method Not Allowed" };

  try {
    const body = JSON.parse(event.body || "{}");
    const artistId = String(body.artistId || "").trim();
    const type = body.type as EventType;
    const payload = body.payload || {};

    if (!artistId || !type) return { statusCode: 400, body: "Missing artistId/type" };

    const client = new Client({ connectionString: process.env.NEON_DATABASE_URL });
    await client.connect();

    const res = await client.query(
      `select endpoint, p256dh, auth from push_subscriptions where artist_id = $1`,
      [artistId]
    );

    const msg = buildPayload(type, payload);

    // send to every subscribed device for that artist
    for (const row of res.rows) {
      const subscription = {
        endpoint: row.endpoint,
        keys: { p256dh: row.p256dh, auth: row.auth },
      };

      try {
        await webpush.sendNotification(subscription as any, JSON.stringify(msg));
      } catch (err: any) {
        // If subscription is gone, we can optionally delete it later
        // (keep it simple for now)
      }
    }

    await client.end();

    return { statusCode: 200, body: JSON.stringify({ ok: true, sent: res.rowCount }) };
  } catch (e: any) {
    return { statusCode: 500, body: `Server error: ${e?.message || e}` };
  }
};
