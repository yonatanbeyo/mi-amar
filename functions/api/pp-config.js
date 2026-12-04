import { json, ready, E, DB, priceNow, CURRENCY } from "./_pp.js";
// the public client id for the PayPal buttons (not a secret), and whether checkout is switched on.
// Checkout only opens when the database key works too, so nobody can pay without the group opening.
export async function onRequestGet({ env }) {
  let on = ready(env);
  if (on) { try { const r = await fetch(`${DB}/unlocks.json?shallow=true&auth=${encodeURIComponent(E(env).db)}`); on = r.ok; } catch { on = false; } }
  return json({ on, clientId: E(env).id, price: priceNow(), currency: CURRENCY });
}
