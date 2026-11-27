import { describe, expect, it } from "vitest";
import { decryptCredential, encryptCredential } from "./crypto";

describe("integration credential envelope", () => {
  it("round-trips credentials with AES-GCM and redacts the fingerprint to a stable hash", () => {
    process.env.WEALTHOS_INTEGRATION_KEY = Buffer.alloc(32, 7).toString("base64");
    const encrypted = encryptCredential({ apiKey: "key", secret: "secret", accessToken: "token" });
    expect(encrypted.ciphertext.length).toBeGreaterThan(17);
    expect(encrypted.nonce).toHaveLength(12);
    expect(encrypted.keyVersion).toBe(1);
    expect(encrypted.fingerprint).toMatch(/^[a-f0-9]{64}$/);
    expect(decryptCredential(encrypted.ciphertext, encrypted.nonce, encrypted.keyVersion)).toEqual({ apiKey: "key", secret: "secret", accessToken: "token" });
  });

  it("rejects missing/invalid keys and unsupported/key-envelope tampering", () => {
    delete process.env.WEALTHOS_INTEGRATION_KEY;
    expect(() => encryptCredential({ apiKey: "key", secret: "secret" })).toThrow("INTEGRATION_KEY_MISSING");
    process.env.WEALTHOS_INTEGRATION_KEY = "too-short";
    expect(() => encryptCredential({ apiKey: "key", secret: "secret" })).toThrow("INTEGRATION_KEY_INVALID");
    process.env.WEALTHOS_INTEGRATION_KEY = Buffer.alloc(32, 9).toString("base64");
    const encrypted = encryptCredential({ apiKey: "key", secret: "secret" });
    expect(() => decryptCredential(encrypted.ciphertext, encrypted.nonce, 99)).toThrow("INTEGRATION_KEY_VERSION_UNSUPPORTED");
    const tampered = Buffer.from(encrypted.ciphertext);
    tampered[tampered.length - 1] ^= 1;
    expect(() => decryptCredential(tampered, encrypted.nonce, 1)).toThrow();
  });
});
