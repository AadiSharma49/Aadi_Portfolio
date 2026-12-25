// The contact form, both ends: the page checks with problems(), and api/contact.js answers with receive().
const LIMITS = { name: 100, email: 200, message: 5000 }

export function problems({ name, email, message }) {
  const e = {}
  if (!name.trim()) e.name = 'Add your name.'
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(email.trim())) e.email = 'Add an email address I can reply to.'
  if (!message.trim()) e.message = 'Write a message first.'
  for (const [field, max] of Object.entries(LIMITS)) if (!e[field] && { name, email, message }[field].length > max) e[field] = `Keep this under ${max} characters.`
  return e
}

// At most 3 messages from one address in 10 minutes. Vercel forgets this when the function sleeps, which is fine: it only slows spam down.
const WINDOW = 10 * 60_000
const seen = new Map()
function tooMany(ip, now) {
  for (const [key, times] of seen) if (now - times.at(-1) > WINDOW) seen.delete(key)
  const recent = (seen.get(ip) ?? []).filter((t) => now - t < WINDOW)
  if (recent.length >= 3) return true
  seen.set(ip, [...recent, now])
  return false
}

/** Checks one message and hands it to `send`. Returns the HTTP status; anything but 200 makes the page show my email address. */
export async function receive(body, { ip, send, now = Date.now() }) {
  const fields = ['name', 'email', 'message']
  if (!body || typeof body !== 'object' || fields.some((f) => typeof body[f] !== 'string')) return 400
  // People never see the `trap` field. Bots fill it in.
  if (body.trap || Object.keys(problems(body)).length) return 400
  if (tooMany(ip, now)) return 429
  try {
    await send({ name: body.name.replace(/\s+/g, ' ').trim(), email: body.email.trim(), message: body.message.trim() })
    return 200
  } catch (err) {
    console.error('Contact form could not send:', err.message)
    return 502
  }
}
