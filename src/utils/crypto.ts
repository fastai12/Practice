// Web Crypto API utility for AES-GCM client-side encryption of API Keys

const DEFAULT_SALT_STR = 'LUMINA_AI_WALLPAPER_SALT_2026';

async function deriveKey(passphrase: string, saltUint8: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltUint8,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export interface EncryptedPayload {
  version: string;
  app: string;
  timestamp: string;
  salt: string; // hex
  iv: string; // hex
  ciphertext: string; // hex
}

// Convert ArrayBuffer / Uint8Array to hex string
function bufToHex(buf: ArrayBuffer | Uint8Array): string {
  const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return Array.from(u8)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// Convert hex string to Uint8Array
function hexToBuf(hex: string): Uint8Array {
  const match = hex.match(/.{1,2}/g) || [];
  return new Uint8Array(match.map((byte) => parseInt(byte, 16)));
}

/**
 * Encrypt plain text API Key with AES-256-GCM
 */
export async function encryptApiKey(
  plainKey: string,
  passphrase = 'LUMINA_DEFAULT_SECURE_KEY_2026'
): Promise<EncryptedPayload> {
  const enc = new TextEncoder();
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));

  const key = await deriveKey(passphrase, salt);

  const encryptedBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv,
    },
    key,
    enc.encode(plainKey)
  );

  return {
    version: '1.0',
    app: 'LUMINA_AI_WALLPAPER',
    timestamp: new Date().toISOString(),
    salt: bufToHex(salt),
    iv: bufToHex(iv),
    ciphertext: bufToHex(encryptedBuffer),
  };
}

/**
 * Decrypt AES-256-GCM encrypted payload back to plain text
 */
export async function decryptApiKey(
  payload: EncryptedPayload,
  passphrase = 'LUMINA_DEFAULT_SECURE_KEY_2026'
): Promise<string> {
  const dec = new TextDecoder();
  const salt = hexToBuf(payload.salt);
  const iv = hexToBuf(payload.iv);
  const ciphertext = hexToBuf(payload.ciphertext);

  const key = await deriveKey(passphrase, salt);

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv,
    },
    key,
    ciphertext
  );

  return dec.decode(decryptedBuffer);
}

/**
 * Download Encrypted Key Payload as file to local drive
 */
export function downloadEncryptedKeyFile(payload: EncryptedPayload, fileName = 'lumina_api_keys.enc.json') {
  const jsonStr = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
