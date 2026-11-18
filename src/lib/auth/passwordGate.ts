/**
 * Server-side cryptographic configuration and HMAC-SHA256 verification for PasswordGate.
 *
 * Security design:
 * - Never imported by client components; secrets remain exclusively on the Node.js server.
 * - Uses Web Crypto API (crypto.subtle) for compatibility across Node.js Server Actions and Next.js Proxy.
 * - Cookie stores a cryptographic HMAC-SHA256 signature rather than a static string, preventing manual cookie forgery.
 * - If SITE_PASSWORD is not set in the environment, the gate is disabled (public access).
 */

export const PASSWORD_GATE_COOKIE_NAME = 'crew_access_token';
export const PASSWORD_GATE_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days
const TOKEN_PAYLOAD = 'crew_republic_authenticated_session_v1';

function getConfiguredPassword(): string {
  return (process.env.SITE_PASSWORD || '').trim();
}

function getHmacSecret(): string {
  const customSecret = (process.env.SITE_PASSWORD_SECRET || '').trim();
  const password = getConfiguredPassword();
  return customSecret ? `${customSecret}:${password}` : `crew_hmac_key:${password}`;
}

/**
 * Returns true if staging password protection is enabled via SITE_PASSWORD env variable.
 */
export function isPasswordGateEnabled(): boolean {
  return getConfiguredPassword().length > 0;
}

/**
 * Constant-time string comparison to prevent timing side-channel attacks.
 */
function timingSafeEqualString(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);

  if (aBytes.length !== bBytes.length) {
    return false;
  }

  let diff = 0;
  for (let i = 0; i < aBytes.length; i += 1) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

/**
 * Generates an HMAC-SHA256 hex token signed with the server secret.
 */
export async function generateAccessToken(): Promise<string> {
  const secret = getHmacSecret();
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);
  const messageData = encoder.encode(TOKEN_PAYLOAD);

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign('HMAC', cryptoKey, messageData);
  const hashArray = Array.from(new Uint8Array(signature));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Verifies a user-supplied password against process.env.SITE_PASSWORD on the server.
 */
export function verifyPasswordInput(input: string): boolean {
  if (!isPasswordGateEnabled()) {
    return true;
  }
  if (!input) {
    return false;
  }
  return timingSafeEqualString(input.trim(), getConfiguredPassword());
}

/**
 * Verifies the HMAC-SHA256 cookie token on the server.
 */
export async function verifyAccessToken(
  token: string | undefined | null
): Promise<boolean> {
  if (!isPasswordGateEnabled()) {
    return true;
  }
  if (!token) {
    return false;
  }

  const expectedToken = await generateAccessToken();
  return timingSafeEqualString(token, expectedToken);
}
