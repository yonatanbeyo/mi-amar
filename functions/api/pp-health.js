import { json, ready, token, dbGet } from "./_pp.js";
// a quick check that the keys in the dashboard really work. Says only yes or no, never shows a key.
export async function onRequestGet({ env }) {
  const out = { keys: ready(env), paypal: false, firebase: false };
  if (!out.keys) return json(out);
  try { out.paypal = !!(await token(env)); } catch {}
  try { out.firebase = (await dbGet(env, "stats/total/en_visit")) !== null; } catch {}
  return json(out);
}
