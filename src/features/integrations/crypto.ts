import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import type { Credential } from "./adapters";

const currentKeyVersion = 1;
function key() {
  const value = process.env.WEALTHOS_INTEGRATION_KEY;
  if (!value) throw new Error("INTEGRATION_KEY_MISSING");
  let raw: Buffer;
  if (/^[A-Fa-f0-9]{64}$/.test(value)) raw = Buffer.from(value, "hex");
  else {
    raw = Buffer.from(value, "base64");
  }
  if (raw.length !== 32) throw new Error("INTEGRATION_KEY_INVALID");
  return raw;
}
export function encryptCredential(credential: Credential) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), nonce);
  const payload = Buffer.concat([cipher.update(JSON.stringify(credential), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  const envelope = Buffer.concat([payload, tag]);
  const fingerprint = createHash("sha256").update(JSON.stringify(credential)).digest("hex");
  return { ciphertext: envelope, nonce, fingerprint, keyVersion: currentKeyVersion };
}
export function decryptCredential(ciphertext: Buffer, nonce: Buffer, keyVersion: number): Credential {
  if (keyVersion !== currentKeyVersion) throw new Error("INTEGRATION_KEY_VERSION_UNSUPPORTED");
  if (nonce.length !== 12 || ciphertext.length < 17) throw new Error("INTEGRATION_ENVELOPE_INVALID");
  const decipher = createDecipheriv("aes-256-gcm", key(), nonce);
  decipher.setAuthTag(ciphertext.subarray(ciphertext.length - 16));
  const plaintext = Buffer.concat([decipher.update(ciphertext.subarray(0, ciphertext.length - 16)), decipher.final()]);
  const parsed = JSON.parse(plaintext.toString("utf8")) as Credential;
  if (!parsed.apiKey || !parsed.secret) throw new Error("INTEGRATION_CREDENTIAL_INVALID");
  return parsed;
}
