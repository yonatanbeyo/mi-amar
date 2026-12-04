import { json, ready, token, E, DB } from "./_pp.js";
// a quick check that the keys in the dashboard really work. Says only yes or no, never shows a key.
export async function onRequestGet({ env }) {
  const e = E(env);
  const out = { keys: ready(env), id: !!e.id, secret: !!e.secret, db: !!e.db, paypal: false, firebase: false };
  if (!out.keys) return json(out);
  try { out.paypal = !!(await token(env)); } catch {}
  try { const r = await fetch(`${DB}/unlocks.json?shallow=true&auth=${encodeURIComponent(E(env).db)}`); out.firebase = r.ok; out.fbStatus = r.status; } catch {}
  return json(out);
}
