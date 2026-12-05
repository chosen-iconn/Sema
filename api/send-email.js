// Vercel serverless function: /api/send-email
// A tiny pass-through to Resend. Stores nothing, logs nothing.
// Place this file at <project root>/api/send-email.js and redeploy.
module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }
  try {
    const auth = req.headers["authorization"] || "";
    const upstream = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: auth, "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });
    const text = await upstream.text();
    res.status(upstream.status).setHeader("Content-Type", "application/json").send(text);
  } catch (e) {
    res.status(502).json({ message: "Proxy error: " + e.message });
  }
};
