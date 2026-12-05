/* eGrade email test - static page, no backend of your own.
 *
 * ENDPOINT:
 *   ""  -> calls https://api.resend.com/emails directly from the browser.
 *          Resend usually blocks browser calls (CORS), so this will likely
 *          show "Failed to fetch".
 *   URL -> your tiny proxy (see resend-proxy-worker.js), e.g.
 *          "https://egrade-resend-proxy.YOURNAME.workers.dev"
 */
const ENDPOINT = "/api/send-email";
const FROM = "eGrade <no-reply@mail.egrade.co.ke>";

function layout(title, body, preheader) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#F3F5F8;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F3F5F8;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#FFFFFF;border-radius:10px;overflow:hidden;">
<tr><td style="background:#0F2A4A;padding:28px 32px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td align="center" valign="middle" width="44" height="44" style="width:44px;height:44px;background:#1E9E6A;border-radius:10px;color:#FFFFFF;font-family:Georgia,serif;font-size:26px;font-weight:bold;line-height:44px;">e</td>
<td style="padding-left:12px;font-family:Georgia,serif;font-size:26px;font-weight:bold;color:#FFFFFF;">eGrade</td></tr></table></td></tr>
<tr><td style="background:#1E9E6A;height:4px;font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:36px 32px 32px 32px;font-family:Arial,Helvetica,sans-serif;color:#2B3440;font-size:16px;line-height:26px;">${body}</td></tr>
<tr><td style="background:#0F2A4A;padding:24px 32px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:19px;color:#B8C4D4;">
<strong style="color:#FFFFFF;">eGrade</strong> &middot; Nairobi, Kenya<br>
<a href="https://egrade.co.ke" style="color:#B8C4D4;">egrade.co.ke</a><br><br>
This is a test message sent from the eGrade platform.</td></tr>
</table></td></tr></table></body></html>`;
}

const h1 = (t) => `<h1 style="margin:0 0 16px 0;font-family:Georgia,serif;font-size:26px;line-height:34px;color:#0F2A4A;">${t}</h1>`;
const p = (t) => `<p style="margin:0 0 16px 0;">${t}</p>`;
const button = (label, href) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px 0;"><tr><td bgcolor="#1E9E6A" style="border-radius:6px;"><a href="${href}" target="_blank" style="display:inline-block;padding:14px 28px;font-family:Arial,sans-serif;font-size:16px;font-weight:bold;color:#FFFFFF;text-decoration:none;">${label}</a></td></tr></table>`;
const signoff = `<p style="margin:0;">Kind regards,<br><strong style="color:#0F2A4A;">The eGrade Team</strong></p>`;

const cell = (t, extra = "") => `<td style="padding:10px 14px;border-top:1px solid #E1E6EC;${extra}">${t}</td>`;
const row = (a, b, c) => `<tr>${cell(a)}${cell(b, "text-align:right;")}${cell(c, "text-align:right;")}</tr>`;

const TEMPLATES = {
  welcome: {
    subject: "Welcome to eGrade",
    html: layout("Welcome to eGrade",
      h1("Welcome to eGrade") +
      p("Dear Test User,") +
      p("Your eGrade account is ready. You can now sign in to manage classes, record assessments and view results in one place.") +
      button("Sign in to eGrade", "https://egrade.co.ke") +
      p("If you need help getting started, simply reply to this email.") + signoff,
      "Your eGrade account is ready."),
  },
  results: {
    subject: "Your Term 2 results are ready",
    html: layout("Term 2 results",
      h1("Term 2 results are ready") +
      p("Dear Parent/Guardian of <strong>Test Student</strong>,") +
      p("The Term 2 results for Form 3 North have been published. A summary is below.") +
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #E1E6EC;margin:0 0 20px 0;font-size:15px;">
<tr style="background:#EAF6F0;"><td style="padding:10px 14px;font-weight:bold;color:#0F2A4A;">Subject</td><td align="right" style="padding:10px 14px;font-weight:bold;color:#0F2A4A;">Score</td><td align="right" style="padding:10px 14px;font-weight:bold;color:#0F2A4A;">Grade</td></tr>
${row("Mathematics", "78", "A-")}${row("English", "71", "B+")}${row("Kiswahili", "66", "B")}${row("Biology", "74", "A-")}
</table>` +
      button("View full report", "https://egrade.co.ke") + signoff,
      "Term 2 results have been published."),
  },
  reset: {
    subject: "Reset your eGrade password",
    html: layout("Reset your password",
      h1("Reset your password") +
      p("Dear Test User,") +
      p("We received a request to reset the password for your eGrade account. Select the button below to choose a new one. This link expires in 60 minutes.") +
      button("Reset password", "https://egrade.co.ke/reset-password?token=TEST") +
      p("If you did not request this, you can safely ignore this email. Your password will not change.") + signoff,
      "Use this link to reset your eGrade password."),
  },
};

/** Sends one test email. Returns { ok, message }. */
async function sendTestEmail(template, to, apiKey) {
  const tpl = TEMPLATES[template];
  if (!tpl) return { ok: false, message: "Unknown template" };
  try {
    const res = await fetch(ENDPOINT || "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [to], subject: "[Test] " + tpl.subject, html: tpl.html }),
    });
    const text = await res.text();
    let data = {}; try { data = JSON.parse(text); } catch (e) {}
    if (!res.ok) return { ok: false, message: (data.message || text.slice(0, 150)) + " [" + res.status + "]" };
    return { ok: true, message: "Sent (id: " + data.id + ")" };
  } catch (e) {
    const hint = ENDPOINT
      ? "Could not reach /api/send-email. Check that api/send-email.js is deployed."
      : "Browser blocked the call (CORS). Deploy resend-proxy-worker.js and set ENDPOINT.";
    return { ok: false, message: e.message + ". " + hint };
  }
}

/* ---- Page wiring ---- */
const $ = (id) => document.getElementById(id);
const buttons = document.querySelectorAll("button");

function addLog(template, result) {
  const empty = $("empty");
  if (empty) empty.remove();
  const line = document.createElement("p");
  line.className = result.ok ? "ok" : "err";
  const name = document.createElement("strong");
  name.textContent = template + ": ";
  line.appendChild(name);
  line.appendChild(document.createTextNode(result.message));
  $("log").insertBefore(line, $("log").children[1] || null);
}

async function run(templates) {
  const apiKey = $("apiKey").value.trim();
  const to = $("toEmail").value.trim();
  if (!apiKey) return alert("Enter your Resend API key.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return alert("Enter a valid recipient email.");
  buttons.forEach((b) => (b.disabled = true));
  for (const t of templates) addLog(t, await sendTestEmail(t, to, apiKey));
  buttons.forEach((b) => (b.disabled = false));
}

document.querySelectorAll("button[data-template]").forEach((b) =>
  b.addEventListener("click", () => run([b.dataset.template]))
);
$("sendAll").addEventListener("click", () => run(["welcome", "results", "reset"]));
