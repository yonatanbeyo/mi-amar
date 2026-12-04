import { json, ready, pp, dbPut, dbGet, bump, PRICES, CURRENCY, KEY_RE } from "./_pp.js";
// takes the money, checks with PayPal that it really arrived (right amount, right currency, completed),
// and only then opens the group: unlocks/<key>. Safe to call twice for the same order.
export async function onRequestPost({ request, env }) {
  if (!ready(env)) return json({ error: "not_ready" }, 503);
  let id = ""; try { id = String((await request.json()).id || ""); } catch {}
  if (!/^[A-Z0-9]{8,40}$/.test(id)) return json({ error: "bad_id" }, 400);
  let r = await pp(env, `/v2/checkout/orders/${id}/capture`, {});
  if (!r.ok) {
    const issue = r.data?.details?.[0]?.issue || "";
    if (issue === "ORDER_ALREADY_CAPTURED") r = await pp(env, `/v2/checkout/orders/${id}`);
    else if (issue === "INSTRUMENT_DECLINED") return json({ error: "declined" }, 402);
    else return json({ error: "capture_failed", issue }, 502);
  }
  const u = r.data?.purchase_units?.[0] || {}, cap = u.payments?.captures?.[0] || {};
  const key = String(cap.custom_id || u.custom_id || "");
  const paid = cap.status === "COMPLETED" && PRICES.includes(cap.amount?.value) && cap.amount?.currency_code === CURRENCY;
  if (!KEY_RE.test(key)) return json({ error: "bad_key" }, 400);
  await dbPut(env, `pp/${id}`, { k: key, s: cap.status || r.data.status || "?", v: cap.amount?.value || "", c: cap.amount?.currency_code || "", t: { ".sv": "timestamp" } });
  if (!paid) return json({ error: "not_completed", status: cap.status || r.data.status }, 409);
  const had = await dbGet(env, `unlocks/${key}`);
  if (!had) { await dbPut(env, `unlocks/${key}`, { code: "paypal", pp: id, t: { ".sv": "timestamp" } }); await bump(env, "en_pp_paid"); }
  return json({ ok: true });
}
