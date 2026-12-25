// Vercel function: POST /api/contact, for the contact form.
// There are no CORS headers on purpose, so other sites can't use it from a browser.
import { receive } from "../src/lib/contact.js";
import { sendWith } from "../src/lib/mail.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false });
  }
  if (!/^application\/json\b/i.test(req.headers["content-type"] ?? "")) return res.status(415).json({ ok: false });

  let body;
  try {
    body = req.body;
  } catch {
    return res.status(400).json({ ok: false });
  }
  const ip = req.headers["x-real-ip"] ?? "unknown";
  const status = await receive(body, { ip, send: sendWith(process.env.GMAIL_APP_PASSWORD) });
  return res.status(status).json({ ok: status === 200 });
}
