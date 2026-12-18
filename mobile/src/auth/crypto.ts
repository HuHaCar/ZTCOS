import * as Crypto from 'expo-crypto';
import forge from 'node-forge';
import { rawRequest } from '../api/client';

type PublicKeyResponse = {
  keyId: string;
  algorithm: string;
  publicKey: string;
};

// node-forge expects a synchronous secure random source; expo-crypto provides one backed by the OS.
// The extra fields exist at runtime but are missing from the bundled type definitions.
const forgeRuntime = forge as unknown as {
  options: { usePureJavaScript: boolean };
  random: { seedFileSync: (needed: number) => string };
};
forgeRuntime.options.usePureJavaScript = true;
forgeRuntime.random.seedFileSync = (needed: number) => {
  const bytes = Crypto.getRandomBytes(needed);
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += String.fromCharCode(bytes[i]);
  }
  return out;
};

/**
 * Fetches the server's RSA public key and encrypts {password, ts} with RSA-OAEP-SHA256.
 * Returns base64 ciphertext sent as `encryptedPassword` to POST /api/auth/login.
 */
export async function encryptPasswordForLogin(password: string): Promise<string> {
  const { publicKey } = await rawRequest<PublicKeyResponse>('/api/auth/public-key');
  const rsaKey = forge.pki.publicKeyFromPem(publicKey);
  const payload = JSON.stringify({ password, ts: Date.now() });
  const encrypted = rsaKey.encrypt(payload, 'RSA-OAEP', {
    md: forge.md.sha256.create(),
    mgf1: { md: forge.md.sha256.create() },
  });
  return forge.util.encode64(encrypted);
}
