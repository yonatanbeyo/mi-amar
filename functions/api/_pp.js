// Shared helpers for the PayPal checkout of the English site.
// Secrets live only in the Cloudflare project settings (PAYPAL_CLIENT_ID, PAYPAL_SECRET, FIREBASE_SECRET).
// Nothing from the chat ever reaches here: only the group's one-way fingerprint (20 hex characters).
// Launch price $4.99 until the end of Dec 31 (Israel time = 22:00 UTC), then $6.99. The browser shows the same switch.
export const LAUNCH_END = Date.UTC(2026, 11, 31, 22, 0, 0);
export const PRICES = ["4.99", "6.99"], CURRENCY = "USD";
export const priceNow = () => (Date.now() < LAUNCH_END ? "4.99" : "6.99");
export const PP = "https://api-m.paypal.com";
export const DB = "https://mi-amar-default-rtdb.firebaseio.com";
export const KEY_RE = /^[0-9a-f]{20}$/;
export const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
// values pasted into the dashboard often carry a stray space or line break: always trim them
export const E = (env) => ({ id: String(env.PAYPAL_CLIENT_ID || "").trim(), secret: String(env.PAYPAL_SECRET || "").trim(), db: String(env.FIREBASE_SECRET || "").trim() });
export const ready = (env) => { const e = E(env); return !!(e.id && e.secret && e.db); };
export async function token(env) {
  const r = await fetch(`${PP}/v1/oauth2/token`, { method: "POST", headers: { authorization: "Basic " + btoa(`${E(env).id}:${E(env).secret}`), "content-type": "application/x-www-form-urlencoded" }, body: "grant_type=client_credentials" });
  if (!r.ok) throw new Error("paypal auth " + r.status);
  return (await r.json()).access_token;
}
export async function pp(env, path, body) {
  const t = await token(env);
  const r = await fetch(PP + path, { method: body === undefined ? "GET" : "POST", headers: { authorization: "Bearer " + t, "content-type": "application/json", prefer: "return=representation" }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { ok: r.ok, status: r.status, data: await r.json().catch(() => ({})) };
}
export async function dbPut(env, path, val) {
  const r = await fetch(`${DB}/${path}.json?auth=${encodeURIComponent(E(env).db)}`, { method: "PUT", body: JSON.stringify(val) });
  if (!r.ok) throw new Error("db " + r.status);
}
export async function dbGet(env, path) {
  const r = await fetch(`${DB}/${path}.json?auth=${encodeURIComponent(E(env).db)}`);
  return r.ok ? r.json() : null;
}
export async function bump(env, key) {
  try { const day = new Date().toISOString().slice(0, 10);
    await Promise.all([`stats/total/${key}`, `stats/days/${day}/${key}`].map((p) => fetch(`${DB}/${p}.json?auth=${encodeURIComponent(E(env).db)}`, { method: "PUT", body: JSON.stringify({ ".sv": { increment: 1 } }) }))); } catch {}
}
