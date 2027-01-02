const APP_LOCK_STORAGE_KEY = 'sanchay365_app_lock_v1';
const PBKDF2_ITERATIONS = 100000;

export interface AppLockConfig {
  enabled: boolean;
  username: string;
  passwordHash: string;
  passwordSalt: string;
  recoveryPhoneHash: string;
  recoveryPhoneSalt: string;
  recoveryPhoneHint: string; // e.g. "••••••077"
  biometricEnabled: boolean;
  biometricCredentialId: string; // base64url encoded
}

export const DEFAULT_APP_LOCK: AppLockConfig = {
  enabled: false,
  username: '',
  passwordHash: '',
  passwordSalt: '',
  recoveryPhoneHash: '',
  recoveryPhoneSalt: '',
  recoveryPhoneHint: '',
  biometricEnabled: false,
  biometricCredentialId: '',
};

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return base64ToBytes(padded + '='.repeat(padLen));
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buf = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buf).set(bytes);
  return buf;
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export function normalizePhone(raw: string): string {
  const ascii = raw.replace(/[০-৯]/g, (ch) => String('০১২৩৪৫৬৭৮৯'.indexOf(ch)));
  return ascii.replace(/[^\d]/g, '');
}

export function maskPhoneHint(raw: string): string {
  const digits = normalizePhone(raw);
  if (digits.length <= 3) return '•••';
  return `${'•'.repeat(Math.min(7, digits.length - 3))}${digits.slice(-3)}`;
}

export async function hashSecret(
  secret: string,
  existingSaltB64?: string
): Promise<{ hash: string; salt: string }> {
  const saltBytes = existingSaltB64
    ? base64ToBytes(existingSaltB64)
    : crypto.getRandomValues(new Uint8Array(16));

  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(saltBytes),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return {
    hash: bytesToBase64(new Uint8Array(derived)),
    salt: bytesToBase64(saltBytes),
  };
}

export async function verifySecret(
  secret: string,
  storedHashB64: string,
  storedSaltB64: string
): Promise<boolean> {
  if (!secret || !storedHashB64 || !storedSaltB64) return false;
  try {
    const computed = await hashSecret(secret, storedSaltB64);
    return timingSafeEqual(base64ToBytes(computed.hash), base64ToBytes(storedHashB64));
  } catch {
    return false;
  }
}

export function loadAppLockConfig(): AppLockConfig {
  try {
    const raw = localStorage.getItem(APP_LOCK_STORAGE_KEY);
    if (!raw) return DEFAULT_APP_LOCK;
    const parsed = JSON.parse(raw) as Partial<AppLockConfig>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_APP_LOCK;
    const username = typeof parsed.username === 'string' ? parsed.username.trim().slice(0, 40) : '';
    const passwordHash = typeof parsed.passwordHash === 'string' ? parsed.passwordHash : '';
    const passwordSalt = typeof parsed.passwordSalt === 'string' ? parsed.passwordSalt : '';
    const hasValidCredentials = Boolean(username && passwordHash && passwordSalt);
    return {
      enabled: Boolean(parsed.enabled) && hasValidCredentials,
      username,
      passwordHash,
      passwordSalt,
      recoveryPhoneHash: typeof parsed.recoveryPhoneHash === 'string' ? parsed.recoveryPhoneHash : '',
      recoveryPhoneSalt: typeof parsed.recoveryPhoneSalt === 'string' ? parsed.recoveryPhoneSalt : '',
      recoveryPhoneHint: typeof parsed.recoveryPhoneHint === 'string' ? parsed.recoveryPhoneHint.slice(0, 16) : '',
      biometricEnabled: Boolean(parsed.biometricEnabled),
      biometricCredentialId:
        typeof parsed.biometricCredentialId === 'string' ? parsed.biometricCredentialId : '',
    };
  } catch {
    return DEFAULT_APP_LOCK;
  }
}

export function saveAppLockConfig(config: AppLockConfig): void {
  try {
    localStorage.setItem(APP_LOCK_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export async function isBiometricSupported(): Promise<boolean> {
  if (typeof window === 'undefined' || !window.PublicKeyCredential || !navigator.credentials) {
    return false;
  }
  try {
    if (typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
      return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    }
    return false;
  } catch {
    return false;
  }
}

export async function registerBiometric(username: string): Promise<string> {
  const challenge = crypto.getRandomValues(new Uint8Array(32));
  const userId = crypto.getRandomValues(new Uint8Array(16));

  const credential = (await navigator.credentials.create({
    publicKey: {
      challenge: toArrayBuffer(challenge),
      rp: {
        name: 'Sanchay 365',
      },
      user: {
        id: toArrayBuffer(userId),
        name: username || 'sanchay-user',
        displayName: username || 'Sanchay 365 User',
      },
      pubKeyCredParams: [
        { alg: -7, type: 'public-key' }, // ES256
        { alg: -257, type: 'public-key' }, // RS256
      ],
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        userVerification: 'required',
        residentKey: 'preferred',
      },
      timeout: 60000,
      attestation: 'none',
    },
  })) as PublicKeyCredential | null;

  if (!credential) {
    throw new Error('Biometric registration cancelled');
  }

  return bytesToBase64Url(new Uint8Array(credential.rawId));
}

export async function verifyBiometric(credentialIdB64Url: string): Promise<boolean> {
  if (!credentialIdB64Url) return false;
  const challenge = crypto.getRandomValues(new Uint8Array(32));
  const credIdBytes = base64UrlToBytes(credentialIdB64Url);

  const assertion = await navigator.credentials.get({
    publicKey: {
      challenge: toArrayBuffer(challenge),
      allowCredentials: [
        {
          id: toArrayBuffer(credIdBytes),
          type: 'public-key',
          transports: ['internal'],
        },
      ],
      userVerification: 'required',
      timeout: 60000,
    },
  });

  return Boolean(assertion);
}
