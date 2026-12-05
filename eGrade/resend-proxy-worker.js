// Cloudflare Worker: a tiny pass-through so a static page can call Resend.
// It stores nothing and only forwards to api.resend.com/emails.
// Setup: Cloudflare dashboard > Workers & Pages > Create > Hello World >
// Edit code > paste this > Deploy. Copy the *.workers.dev URL into ENDPOINT in egrademail.js.
export default {
  async fetch(req) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

    const upstream = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: req.headers.get("Authorization") || "",
        "Content-Type": "application/json",
      },
      body: await req.text(),
    });
    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  },
};
