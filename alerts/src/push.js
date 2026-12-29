/* Web push by the book: RFC 8291 (encryption) and RFC 8292 (VAPID, how a sender identifies itself). */
const enc = new TextEncoder();
export const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const EC = name => ({ name, namedCurve: "P-256" });
const join = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
};

export async function newKeys() {
  const k = await crypto.subtle.generateKey(EC("ECDSA"), true, ["sign", "verify"]);
  return { pub: b64(await crypto.subtle.exportKey("raw", k.publicKey)), jwk: await crypto.subtle.exportKey("jwk", k.privateKey) };
}
export async function newToken(jwk, aud, sub, exp) {
  const part = o => b64(enc.encode(JSON.stringify(o)));
  const text = part({ typ: "JWT", alg: "ES256" }) + "." + part({ aud, exp, sub });
  const key = await crypto.subtle.importKey("jwk", jwk, EC("ECDSA"), false, ["sign"]);
  return text + "." + b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(text)));
}
async function derive(ikm, salt, info, bytes) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, bytes * 8));
}
/* Only the phone that made the subscription can read the result; the push service cannot */
export async function encrypt(text, p256dh, auth) {
  const phone = unb64(p256dh), salt = crypto.getRandomValues(new Uint8Array(16));
  const mine = await crypto.subtle.generateKey(EC("ECDH"), true, ["deriveBits"]);
  const pub = new Uint8Array(await crypto.subtle.exportKey("raw", mine.publicKey));
  const theirs = await crypto.subtle.importKey("raw", phone, EC("ECDH"), false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: theirs }, mine.privateKey, 256));
  const ikm = await derive(shared, unb64(auth), join(enc.encode("WebPush: info\0"), phone, pub), 32);
  const key = await crypto.subtle.importKey("raw", await derive(ikm, salt, enc.encode("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]);
  const iv = await derive(ikm, salt, enc.encode("Content-Encoding: nonce\0"), 12);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, join(enc.encode(text), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, pub.length]), pub, body);   // 4096-byte record
}
