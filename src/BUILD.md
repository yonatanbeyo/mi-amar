# Building the site

`index.html` = `src/template.html` (copied as is). `app.js` = bundle of `src/entry.ts`. `admin.js` = bundle of `src/admin.ts`:

    npm i firebase@10.14.1 qrcode-generator@1.4.4 jszip esbuild
    npx esbuild src/entry.ts --bundle --format=iife --minify --target=es2020 --outfile=app.js
    npx esbuild src/admin.ts --bundle --format=iife --minify --target=es2020 --outfile=admin.js
    V=$(date +%s); sed "s#src=\"app.js\"#src=\"app.js?v=$V\"#; s#src=\"config.js\"#src=\"config.js?v=$V\"#" src/template.html > index.html   # new version number every build, so phones never mix old and new files
    cp src/stats.html stats.html && cp src/admin.html admin.html && cp src/terms.html terms.html

`firebase-rules.json` must also be pasted by hand into Firebase console → Realtime Database → Rules.

## Premium (src/premium.ts)
- My groups: uploaded chats are saved on the phone only (text in IndexedDB "miamar"/chats, list in localStorage my_chats), shown on the home page; never sent to a server.
- Group scan (src/scan.ts): the short show after an upload, a couple of findings free and the rest locked; once per chat.
- Premium pass (src/pass.ts): the full-screen page that shows what premium adds and what stays free.
- Year summary (including Bubbi's diagnosis of the group), media round, the secrets round (spicy in-game questions, premium only), certificates, the unlock ceremony and the Bit payment window. Everything about the chat runs on the device.
- A paid chat is remembered by a one-way fingerprint (`unlocks/<key>`). Payments wait in `pay/<code>` until approved in `admin.html`.
- Only the Google account in the rules (and in `src/admin.ts`) can read payments or unlock. Firebase console → Authentication → Sign-in method: Google must be on, and the site's domain must be in the authorized domains.
- Media for phones goes phone-to-phone (WebRTC data channel). Firebase only carries the short setup messages under `games/<code>/x`.

## English site (/en): the year summary with PayPal
- `src/en/app.ts` (the page logic), `src/en/template.html`, `src/en/premium.ts` (a translated copy of the summary from `src/premium.ts`; the Hebrew file is never touched by it), `src/en/buddy.ts`. The sample chat is `en/sample.txt`.

      npx esbuild src/en/app.ts --bundle --format=iife --minify --target=es2020 --outfile=en/app.js
      V=$(date +%s); sed "s#src=\"app.js\"#src=\"app.js?v=$V\"#; s#src=\"/config.js\"#src=\"/config.js?v=$V\"#" src/en/template.html > en/index.html

- Payment: PayPal buttons in the browser; `functions/api/pp-order.js` creates the order ($4.99, set on the server), `functions/api/pp-capture.js` takes the money, checks it with PayPal and only then writes `unlocks/<key>` (and `pp/<order id>`).
- Cloudflare project settings → Variables and Secrets: `PAYPAL_CLIENT_ID`, `PAYPAL_SECRET`, `FIREBASE_SECRET` (Firebase → Project settings → Service accounts → Database secrets). Until all three are there, the buy screen says checkout opens soon.
- English stats are counted with an `en_` prefix.
