import { json, ready, pp, priceNow, CURRENCY, KEY_RE } from "./_pp.js";
// creates an order for exactly one group. The price is set here, never by the browser.
export async function onRequestPost({ request, env }) {
  if (!ready(env)) return json({ error: "not_ready" }, 503);
  let key = ""; try { key = String((await request.json()).key || ""); } catch {}
  if (!KEY_RE.test(key)) return json({ error: "bad_key" }, 400);
  const r = await pp(env, "/v2/checkout/orders", {
    intent: "CAPTURE",
    purchase_units: [{ amount: { currency_code: CURRENCY, value: priceNow() }, custom_id: key, description: "Who Said It? Premium for one group chat" }],
    application_context: { brand_name: "Who Said It?", shipping_preference: "NO_SHIPPING", user_action: "PAY_NOW" },
  });
  if (!r.ok || !r.data.id) return json({ error: "order_failed" }, 502);
  return json({ id: r.data.id });
}
