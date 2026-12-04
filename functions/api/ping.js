export const onRequestGet = () => new Response(JSON.stringify({ ok: true, t: Date.now() }), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
