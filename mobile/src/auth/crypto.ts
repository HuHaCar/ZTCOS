import * as Crypto from 'expo-crypto';
import forge from 'node-forge';
import { rawRequest } from '../api/client';

type PublicKeyResponse = {
  keyId: string;
  algorithm: string;
  publicKey: string;
};

// node-forge 需要同步安全随机源，expo-crypto 提供由系统支持的安全随机数。
// 这些字段在运行时存在，但类型定义中缺失，因此做类型断言。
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
 * 获取服务端 RSA 公钥，并用 RSA-OAEP-SHA256 加密 {password, ts}。
 * 返回 Base64 密文，作为 `encryptedPassword` 提交到 POST /api/auth/login。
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
