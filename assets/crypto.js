// CV encryption, all in the browser (Web Crypto, no libraries).
// Each CV gets a fresh AES-256-GCM key; that key is wrapped with the committee's RSA-OAEP public key.
// File format: "HBCV1" | uint16 wrapped-key length | wrapped key | 12-byte IV | ciphertext
(function () {
  const MAGIC = new TextEncoder().encode("HBCV1");
  const RSA = { name: "RSA-OAEP", hash: "SHA-256" };
  const subtle = crypto.subtle;

  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

  async function keyId(publicJwk) {
    const d = await subtle.digest("SHA-256", new TextEncoder().encode(publicJwk.n));
    return [...new Uint8Array(d)].slice(0, 8).map((x) => x.toString(16).padStart(2, "0")).join("");
  }

  async function encryptFile(data, publicJwk) {
    const pub = await subtle.importKey("jwk", publicJwk, RSA, false, ["wrapKey"]);
    const aes = await subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt"]);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv }, aes, data));
    const wrapped = new Uint8Array(await subtle.wrapKey("raw", aes, pub, RSA));
    const out = new Uint8Array(MAGIC.length + 2 + wrapped.length + iv.length + ct.length);
    let o = 0;
    out.set(MAGIC, o); o += MAGIC.length;
    out[o++] = wrapped.length >> 8; out[o++] = wrapped.length & 255;
    out.set(wrapped, o); o += wrapped.length;
    out.set(iv, o); o += iv.length;
    out.set(ct, o);
    return out;
  }

  async function decryptFile(bytes, privateKey) {
    bytes = new Uint8Array(bytes);
    for (let i = 0; i < MAGIC.length; i++) if (bytes[i] !== MAGIC[i]) throw new Error("Not a Hackbridge encrypted CV");
    let o = MAGIC.length;
    const len = (bytes[o] << 8) | bytes[o + 1]; o += 2;
    const wrapped = bytes.slice(o, o + len); o += len;
    const iv = bytes.slice(o, o + 12); o += 12;
    const aes = await subtle.unwrapKey("raw", wrapped, privateKey, RSA, { name: "AES-GCM" }, false, ["decrypt"]);
    return subtle.decrypt({ name: "AES-GCM", iv }, aes, bytes.slice(o));
  }

  async function generateKeyPair() {
    const kp = await subtle.generateKey({ ...RSA, modulusLength: 4096, publicExponent: new Uint8Array([1, 0, 1]) }, true, ["wrapKey", "unwrapKey"]);
    const publicJwk = await subtle.exportKey("jwk", kp.publicKey);
    const pkcs8 = await subtle.exportKey("pkcs8", kp.privateKey);
    const lines = b64(pkcs8).match(/.{1,64}/g).join("\n");
    const id = await keyId(publicJwk);
    const privatePem = `-----BEGIN PRIVATE KEY-----\n${lines}\n-----END PRIVATE KEY-----\n`;
    return { publicJwk: { kty: publicJwk.kty, n: publicJwk.n, e: publicJwk.e, alg: "RSA-OAEP-256", ext: true }, privatePem, id };
  }

  async function importPrivatePem(pem) {
    const body = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
    if (!body) throw new Error("Paste the whole private key, including the BEGIN and END lines");
    return subtle.importKey("pkcs8", unb64(body), RSA, false, ["unwrapKey"]);
  }

  // Check a private key matches a public key by wrapping and unwrapping a test key.
  async function keysMatch(privateKey, publicJwk) {
    try {
      const sample = new TextEncoder().encode("hackbridge-key-check");
      const enc = await encryptFile(sample, publicJwk);
      const dec = new Uint8Array(await decryptFile(enc, privateKey));
      return new TextDecoder().decode(dec) === "hackbridge-key-check";
    } catch { return false; }
  }

  window.HBCrypto = { keyId, encryptFile, decryptFile, generateKeyPair, importPrivatePem, keysMatch };
})();
