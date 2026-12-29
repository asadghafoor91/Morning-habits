import { DurableObject } from "cloudflare:workers";
import { encrypt, newKeys, newToken, unb64 } from "./push.js";

/* Sends Today's finish alerts. The page hands over the finish times of the timers now running; an alarm
   goes off at each one and sends the phone a notification, even if the phone is locked or Today is closed.
   There is nothing to set up: the signing keys are made on first use and never leave Cloudflare. */
const SITE = "https://asadghafoor91.github.io", PAGE = SITE + "/Morning-habits/";
const HOSTS = /^(web\.push\.apple\.com|[\w-]+\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com)$/;
const DAY = 86400_000, LATE = 10 * 60_000;     // an alert more than 10 minutes late is no use

const text = (v, max) => typeof v === "string" && v.length > 0 && v.length <= max;
function clean(p) {                            // accept only a well-formed plan
  const now = Date.now(), s = p?.sub;
  if (!text(p?.id, 64) || !/^[\w-]{16,64}$/.test(p.id) || !Number.isFinite(p.n)) return null;
  if (!Array.isArray(p.ends) || p.ends.length > 6) return null;
  if (!p.ends.every(e => e && Number.isFinite(e.at) && e.at < now + DAY && text(e.title, 60) && text(e.body, 160))) return null;
  const out = { n: p.n, ends: p.ends.map(e => ({ at: e.at, title: e.title, body: e.body })).sort((a, b) => a.at - b.at), sub: null, hello: p.hello === true };
  if (!s) return out.ends.length || out.hello ? null : { id: p.id, ...out };
  try {
    const u = new URL(s.endpoint);
    if (u.protocol !== "https:" || u.port || !HOSTS.test(u.hostname) || s.endpoint.length > 1000) return null;
    if (unb64(s.p256dh).length !== 65 || unb64(s.auth).length !== 16) return null;
  } catch { return null; }
  out.sub = { endpoint: s.endpoint, p256dh: s.p256dh, auth: s.auth };
  return { id: p.id, ...out };
}

/* One object per device, plus one named "keys" that holds the signing keys */
export class Phone extends DurableObject {
  async keys() {
    return this.ctx.blockConcurrencyWhile(async () => {
      let k = await this.ctx.storage.get("keys");
      if (!k) { k = await newKeys(); await this.ctx.storage.put("keys", k); }
      return k;
    });
  }
  async publicKey() { return (await this.keys()).pub; }
  /* Apple asks senders not to renew this token more than once an hour, so it is kept and shared */
  async signature(aud) {
    const k = await this.keys(), name = "token " + aud, now = Date.now();
    let t = await this.ctx.storage.get(name);
    if (!t || t.made < now - DAY / 4) {
      t = { made: now, jwt: await newToken(k.jwk, aud, PAGE, Math.floor((now + DAY / 2) / 1000)) };
      await this.ctx.storage.put(name, t);
    }
    return `vapid t=${t.jwt}, k=${k.pub}`;
  }

  /* n is when the page made this plan; an older one that arrives late must not replace a newer one */
  async plan({ n, sub, ends, hello }) {
    const s = this.ctx.storage;
    if (n < ((await s.get("n")) ?? 0)) return "older";
    if (sub && (await s.get("dead")) === sub.endpoint) return "gone";
    if (hello) {
      const r = await this.send(sub, { title: "Alerts are on", body: "You'll get one like this when each habit finishes." });
      if (r !== "sent") return r;
    }
    ends = ends.filter(e => e.at > Date.now() - 5000);
    if (!ends.length) { await s.delete(["plan"]); await s.put("n", n); await s.deleteAlarm(); return "ok"; }
    await s.put({ n, plan: { sub, ends } });
    await s.setAlarm(ends[0].at);
    return "ok";
  }
  async alarm() {
    const s = this.ctx.storage, p = await s.get("plan");
    if (!p) return;
    const now = Date.now(), due = p.ends.filter(e => e.at <= now), rest = p.ends.filter(e => e.at > now);
    // saved before sending, so a retried alarm cannot send the same alert twice
    if (rest.length) { await s.put("plan", { sub: p.sub, ends: rest }); await s.setAlarm(rest[0].at); } else await s.delete("plan");
    for (const e of due) if (e.at > now - LATE) await this.send(p.sub, e);
  }
  async send(sub, { title, body }) {
    // The "web_push" form lets iOS 18.4 and later show the alert by itself if the page's own code cannot run
    const message = JSON.stringify({ web_push: 8030, notification: { title, body, navigate: PAGE, silent: false } });
    const auth = await this.env.PHONE.get(this.env.PHONE.idFromName("keys")).signature(new URL(sub.endpoint).origin);
    for (let i = 0; i < 3; i++) {
      if (i) await new Promise(r => setTimeout(r, 1000 * i));
      try {
        const r = await fetch(sub.endpoint, {
          method: "POST", redirect: "manual", body: await encrypt(message, sub.p256dh, sub.auth),
          headers: { Authorization: auth, TTL: "600", Urgency: "high", "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream" },
        });
        if (r.ok) return "sent";
        console.error("push refused", r.status, (await r.text()).slice(0, 200));
        if (r.status === 404 || r.status === 410) { await this.ctx.storage.put("dead", sub.endpoint); return "gone"; }
        if (r.status < 500 && r.status !== 429) return "refused";
      } catch (e) { console.error("push failed", String(e.message).slice(0, 200)); }
    }
    return "failed";
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url), route = request.method + " " + url.pathname;
    const reply = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: {
      "Content-Type": "application/json", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Access-Control-Allow-Origin": SITE, Vary: "Origin" } });
    const object = name => env.PHONE.get(env.PHONE.idFromName(name));
    if (route === "GET /") return new Response("Today's alerts service is running.");
    if (route === "GET /key") return reply({ key: await object("keys").publicKey() });
    if (route === "POST /plan") {
      if (request.headers.get("Origin") !== SITE) return reply({ error: "wrong_origin" }, 403);
      const raw = await request.text();
      let p = null;
      if (raw.length < 5000) try { p = clean(JSON.parse(raw)); } catch {}
      if (!p) return reply({ error: "bad_plan" }, 400);
      return reply({ result: await object("phone " + p.id).plan(p) });
    }
    return reply({ error: "not_found" }, 404);
  },
};
