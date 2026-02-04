import type { Handler } from "@netlify/functions";
import { Client } from "pg";

export const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const artistId = String(body.artistId || "").trim();
    const sub = body.subscription;

    if (!artistId || !sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) {
      return { statusCode: 400, body: "Missing artistId or subscription" };
    }

    const client = new Client({ connectionString: process.env.NEON_DATABASE_URL });
    await client.connect();

    await client.query(
      `insert into push_subscriptions (artist_id, endpoint, p256dh, auth)
       values ($1, $2, $3, $4)
       on conflict (endpoint) do update
       set artist_id = excluded.artist_id,
           p256dh = excluded.p256dh,
           auth = excluded.auth`,
      [artistId, sub.endpoint, sub.keys.p256dh, sub.keys.auth]
    );

    await client.end();

    return {
      statusCode: 200,
      body: JSON.stringify({ ok: true }),
      headers: { "content-type": "application/json" },
    };
  } catch (e: any) {
    return { statusCode: 500, body: `Server error: ${e?.message || e}` };
  }
};
