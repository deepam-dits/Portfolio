// The only place the frontend talks to the backend. Every call goes to /api,
// which nginx (or the Vite dev server) forwards to the FastAPI container.
const BASE = import.meta.env.VITE_API_BASE || '/api';

async function request(path, options = {}, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(BASE + path, { ...options, signal: ctrl.signal });
    const body = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, body };
  } finally {
    clearTimeout(timer);
  }
}

/** { maintenance: bool, back_by: "HH:MM" | null } */
export const getStatus = () => request('/status', {}, 1500);

/** Sends a contact ticket. Returns { ok, body: { ok, ticket_id, detail, field } }
 *  20 s: the backend checks the email address (DNS + mail server) before sending. */
export const sendTicket = (ticket) =>
  request('/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(ticket),
  }, 20000);
