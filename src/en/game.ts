// Entry for the English game (/en/play): the same game as the Hebrew site, in English.
// The chat is read and analysed only inside the phone. Nothing from the chat is ever sent anywhere.
import { parseWhatsApp, readChatFile, departedMembers } from "../lib/parser";
import { computeStats } from "../lib/stats";
import { createNet } from "../net";
import * as Premium from "./premium";
import qrcode from "qrcode-generator";
const qr = (text: string) => { const q = qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 6, margin: 0, scalable: true }); };
// English events are counted under their own names, so the Hebrew stats stay clean
const mk = (cfg: any) => { const base: any = createNet(cfg); return { ...base, bump: (k: string) => base.bump("en_" + k), live: (s: string, n?: number) => base.live(("en_" + s).slice(0, 11), n) }; };
(window as any).Chat = { parseWhatsApp, readChatFile, departedMembers, computeStats, createNet: mk, qr };
(window as any).Premium = Premium;
