import { json, ready, PRICE, CURRENCY } from "./_pp.js";
// the public client id for the PayPal buttons (not a secret), and whether checkout is switched on
export const onRequestGet = ({ env }) => json({ on: ready(env), clientId: env.PAYPAL_CLIENT_ID || "", price: PRICE, currency: CURRENCY });
