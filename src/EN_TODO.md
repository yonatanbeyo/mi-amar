# English site: what is done and what is next

Done: /en home, year summary (Wrapped) in English, PayPal checkout (auto unlock), unlock celebration (also when paying inside the summary), no Hebrew, new fonts.

Next, in this order:
1. The game itself in English (/en): same flow as the Hebrew game (src/template.html), translated. Reuse the English premium fork (src/en/premium.ts already holds the media round, certificates, secret files, gold premium bits, mostly still in Hebrew below line ~1589: translate and wire them in).
   - Saved groups: same "saved chats" feature as the Hebrew game (keep it on the phone only, nothing from the chat goes to the server).
   - Gold premium look when unlocked, like the Hebrew game.
2. A stats info page for the English site (copy src/stats.html, point it at the en_* keys: en_pp_paid, en_* counters).
Rules: chat never leaves the phone; free game stays as is; Hebrew site files untouched; English site has no Hebrew text.
