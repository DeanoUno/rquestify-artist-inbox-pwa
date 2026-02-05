import type { Handler } from "@netlify/functions";
import { neon } from "@neondatabase/serverless";

type PushSubscriptionPayload = {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
};

export const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    // 1️⃣ Validate env var (fixes first red underline)
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      return {
        statusCode: 500,
        body: "DATABASE_URL environment variable is not set",
      };
    }

    const body = JSON.parse(event.body || "{}") as {
      artistId?: string;
      subscription?: PushSubscriptionPayload;
    };

    const { artistId, subscription } = body;

    // 2️⃣ Validate payload (fixes second red underline)
    if (
      !artistId ||
      !subscription ||
      !subscription.endpoint ||
      !subscription.keys?.p256dh ||
      !subscription.keys?.auth
    ) {
      return { statusCode: 400, body: "Missing subscription data" };
    }

    const sql = neon(databaseUrl);

    await sql`
      insert into push_subscriptions (artist_id, endpoint, p256dh, auth)
      values (
        ${artistId},
        ${subscription.endpoint},
        ${subscription.keys.p256dh},
        ${subscription.keys.auth}
      )
      on conflict (endpoint) do update set
        artist_id = excluded.artist_id,
        p256dh = excluded.p256dh,
        auth = excluded.auth
    `;

    return {
      statusCode: 200,
      body: JSON.stringify({ ok: true }),
      headers: { "Content-Type": "application/json" },
    };
  } catch (err: any) {
    return { statusCode: 500, body: err.message ?? String(err) };
  }
};
