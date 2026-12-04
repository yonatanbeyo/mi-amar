// The English site: the group chat's year summary ("Wrapped") with PayPal checkout.
// The chat is read and analysed only inside the phone. Nothing from the chat is ever sent anywhere.
import { parseWhatsApp } from "../lib/parser";
import { createNet } from "../net";
import * as Premium from "./premium";
import { BUDDY } from "./buddy";

const app = document.getElementById("app")!;
const base = createNet((window as any).MIAMAR_FIREBASE);
// English events are counted under their own names, so the Hebrew stats stay clean
const NET: any = { ...base, bump: (k: string) => base.bump("en_" + k), live: (s: string, n?: number) => base.live(("en_" + s).slice(0, 11), n) };
const S: any = { demo: false, name: "", loaded: false };
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const year = (() => { const d = new Date(); return d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear(); })();
const bud = (mood: string, size: number) => `<span class="buddy m-${mood}" style="--bs:${size}px">${BUDDY}</span>`;
{ const st = document.createElement("style"); st.textContent = Premium.budCss(); document.head.append(st); }
const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

Premium.init({ buddy: BUDDY, qr: () => "", net: NET, demo: () => S.demo });
NET.live("site");
if (/[?&]r=wa\b/.test(location.search)) NET.bump("ref_wa");
NET.bump("visit");

const STEPS = {
  ios: [["Open the group", "in WhatsApp"], ["Tap the group name", "at the very top"], ["Scroll down, tap <b>Export Chat</b>", ""], ["Choose <b>Without Media</b>", "it's faster"], ["Tap <b>Save to Files</b>", "then come back here and upload it"]],
  android: [["Open the group", "in WhatsApp"], ["Tap <b>⋮</b>", "top right corner"], ["<b>More</b> → <b>Export chat</b>", ""], ["Choose <b>Without media</b>", "it's faster"], ["Save it to <b>Files</b> or Downloads", "then come back here and upload it"]],
};
const stepsHtml = (os: "ios" | "android") => STEPS[os].map((s, i) => `<li><b>${i + 1}</b><span>${s[0]}${s[1] ? `<small>${s[1]}</small>` : ""}</span></li>`).join("");

function home(err = "") {
  app.innerHTML = `
  <header class="top"><span class="brand">Who Said It<i>?</i></span><a class="lang" href="/" hreflang="he" lang="he">עברית</a></header>
  <section class="hero">
    <p class="kick">WhatsApp Wrapped ${year}</p>
    <h1><span class="h1a">Your group chat,</span> <span class="h1b">wrapped.</span></h1>
    <p class="lead">Upload your WhatsApp group chat. Bubbi reads every message and spills <b>who yaps the most, who's up at 3am, and who has a crush on who.</b></p>
  </section>
  <section class="card wr" aria-hidden="true">
    <span class="wr-glow"></span>
    <div class="wr-l"><span>👑 Biggest yapper</span><span>🌙 Who's up at 3am</span><span>😍 Who has a crush on who…</span><span>🔮 Bubbi's predictions for ${year + 1}</span></div>
    <div class="wr-bud">${bud("party", 118)}</div>
  </section>
  <section class="go">
    <input type="file" id="file" accept=".zip,.txt,application/zip,text/plain" hidden>
    <button class="btn big" id="pick" type="button">📂 Upload your group chat</button>
    ${err ? `<p class="err" role="alert">${esc(err)}</p>` : ""}
    <p class="ok">✓ Free to start · no sign-up · your chat never leaves your phone</p>
    <button class="link" id="demo" type="button">or try it with a sample chat →</button>
  </section>
  <details class="card guide" ${err ? "open" : ""}>
    <summary><b>How do I export the chat from WhatsApp?</b><span aria-hidden="true">＋</span></summary>
    <div class="tabs" role="tablist"><button role="tab" data-os="ios" aria-selected="${isIOS}">iPhone</button><button role="tab" data-os="android" aria-selected="${!isIOS}">Android</button></div>
    <ol class="steps" id="steps">${stepsHtml(isIOS ? "ios" : "android")}</ol>
  </details>
  <section class="how">
    <div><b>1</b><strong>Export</strong><span>your group from WhatsApp</span></div>
    <div><b>2</b><strong>Upload</strong><span>it here. It's read on your phone only</span></div>
    <div><b>3</b><strong>Watch</strong><span>your group's year, slide by slide</span></div>
  </section>
  <section class="card faq">
    <details><summary>Is my chat private?</summary><p>Yes. The chat is read and analysed inside your browser, on your phone. It's never uploaded to any server, and nobody (including us) ever sees it. You can even turn on airplane mode after the page loads.</p></details>
    <details><summary>What's free and what's paid?</summary><p>The opening slides are free: total messages, the biggest yapper and more. The full summary, with every slide, the real names, Bubbi's diagnosis and predictions, costs $4.99 once. One person pays and the whole group gets it, forever.</p></details>
    <details><summary>How do I pay?</summary><p>With PayPal or any debit or credit card, through PayPal's secure checkout. You don't need a PayPal account. It unlocks right away.</p></details>
    <details><summary>Does it work for any group?</summary><p>Any WhatsApp group with a few hundred messages or more. The longer the chat, the juicier the summary.</p></details>
  </section>
  <footer class="foot">Who Said It? · made with 💜<br><small>Not affiliated with WhatsApp, Meta or Spotify.</small></footer>`;
  const file = document.getElementById("file") as HTMLInputElement;
  document.getElementById("pick")!.onclick = () => { NET.bump("pick"); file.click(); };
  document.getElementById("demo")!.onclick = () => { NET.bump("demo"); runDemo(); };
  file.onchange = () => { const f = file.files?.[0]; file.value = ""; if (f) upload(f); };
  app.querySelectorAll<HTMLButtonElement>(".tabs button").forEach((b) => (b.onclick = () => {
    app.querySelectorAll(".tabs button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    document.getElementById("steps")!.innerHTML = stepsHtml(b.dataset.os as "ios" | "android");
  }));
  (app.querySelector(".guide") as HTMLDetailsElement).addEventListener("toggle", function (this: HTMLDetailsElement) { if (this.open) NET.bump("guide_open"); });
  if (!RM) app.querySelectorAll<HTMLElement>(".hero > *, .wr, .go").forEach((el, i) => el.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 560, delay: 60 + i * 90, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }));
}

function loading(on: boolean, t = "", n = 0) {
  let el = document.getElementById("ld");
  if (!on) { el?.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "ld"; el.className = "ld"; el.setAttribute("role", "status"); document.body.append(el); }
  el.innerHTML = `<div class="ld-bud">${bud("think", 110)}</div><b>${esc(t)}</b>${n ? `<div class="ld-priv"><span>📱 Read on your phone <em>${n.toLocaleString("en-US")}</em></span><span>☁️ Sent to any server <em class="z">0</em></span></div>` : `<span class="ld-dots"><i></i><i></i><i></i></span>`}`;
}
const paint = (ms = 0) => new Promise((r) => requestAnimationFrame(() => setTimeout(r, ms)));
function chatName(fname: string) {
  return fname.replace(/\.(zip|txt)$/i, "").replace(/^whatsapp\s*chat\s*(with|-|–)?\s*/i, "").replace(/^_?chat$/i, "").trim();
}
async function upload(f: File) {
  NET.bump("upload_try");
  try {
    S.demo = false;
    loading(true, "Opening your chat…"); await paint();
    const text = await Premium.readChat(f);
    loading(true, "Reading the messages…"); await paint();
    const msgs = parseWhatsApp(text);
    const counts = new Map<string, number>(); msgs.forEach((m) => counts.set(m.author, (counts.get(m.author) || 0) + 1));
    const people = [...counts.values()].filter((c) => c >= 3).length;
    if (people < 2) { loading(false); NET.bump("upload_bad"); home(people === 1 ? "That looks like a chat between two people. This needs a group chat." : `"${f.name}" doesn't look like a WhatsApp export. Pick the file WhatsApp made, usually called "WhatsApp Chat - your group name".`); return; }
    if (msgs.length < 30) { loading(false); home("This chat is a bit too short for a summary. Try a busier group!"); return; }
    loading(true, `Found ${msgs.length.toLocaleString("en-US")} messages!`, msgs.length); await paint(1100);
    S.name = chatName(f.name);
    await Premium.useChat(msgs, S.name);
    NET.bump("upload");
    loading(false);
    S.loaded = true;
    Premium.openWrapped();
  } catch (e: any) { loading(false); NET.bump("upload_fail"); home(e?.message && !/[֐-׿]/.test(e.message) ? e.message : "Couldn't read that file. Make sure it's the export from WhatsApp (a .zip or .txt)."); }
}
async function runDemo() {
  try {
    loading(true, "Loading a sample group…"); await paint();
    const text = await (await fetch("/en/sample.txt")).text();
    const msgs = parseWhatsApp(text);
    S.demo = true; S.name = "The Roommates 🏠";
    await Premium.useChat(msgs, S.name);
    loading(false); S.loaded = true;
    Premium.openWrapped();
  } catch { loading(false); home("Couldn't load the sample. Check your connection and try again."); }
}
// back from the summary: offer to watch again, or to show it to the group
window.addEventListener("pm-wrapped-closed", () => setTimeout(() => {
  if (!S.loaded) return;
  home();
  const box = document.createElement("section"); box.className = "card again";
  box.innerHTML = S.demo
    ? `<b>That was a sample group 👆</b><span>Now try it with your real group chat. The real names make it 100x better.</span><button class="btn" id="ag-up" type="button">📂 Upload your group chat</button>`
    : `<b>${Premium.isOn() ? "Your full summary is unlocked 🎉" : "Want to see the rest? 👀"}</b><span>${Premium.isOn() ? "Watch it again, or show it to the group." : "The juiciest slides are still locked."}</span><button class="btn" id="ag-go" type="button">▶ Watch ${S.name ? esc(S.name) + "'s" : "your"} summary again</button>`;
  app.querySelector(".hero")!.after(box);
  const up = box.querySelector<HTMLButtonElement>("#ag-up"); if (up) up.onclick = () => (document.getElementById("file") as HTMLInputElement).click();
  const go = box.querySelector<HTMLButtonElement>("#ag-go"); if (go) go.onclick = () => Premium.openWrapped();
}, 50));
home();
