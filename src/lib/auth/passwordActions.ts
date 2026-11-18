'use server';

import { cookies } from 'next/headers';
import {
  PASSWORD_GATE_COOKIE_NAME,
  PASSWORD_GATE_MAX_AGE_SECONDS,
  generateAccessToken,
  isPasswordGateEnabled,
  verifyAccessToken,
  verifyPasswordInput,
} from './passwordGate';

export interface PasswordGateStatusResult {
  isAuthenticated: boolean;
}

export interface PasswordGateVerifyResult {
  success: boolean;
}

/**
 * Server Action: checks whether the current request has a valid HMAC-signed httpOnly access cookie,
 * or whether the password gate is disabled (no SITE_PASSWORD set).
 */
export async function checkPasswordGateStatusAction(): Promise<PasswordGateStatusResult> {
  if (!isPasswordGateEnabled()) {
    return { isAuthenticated: true };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(PASSWORD_GATE_COOKIE_NAME)?.value;
  const isValid = await verifyAccessToken(token);

  return { isAuthenticated: isValid };
}

/**
 * Server Action: validates the password on the server and issues an httpOnly HMAC-SHA256 cookie.
 */
export async function verifyPasswordGateAction(
  passwordInput: string
): Promise<PasswordGateVerifyResult> {
  if (!verifyPasswordInput(passwordInput)) {
    return { success: false };
  }

  const signedToken = await generateAccessToken();
  const cookieStore = await cookies();

  cookieStore.set(PASSWORD_GATE_COOKIE_NAME, signedToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: PASSWORD_GATE_MAX_AGE_SECONDS,
  });

  return { success: true };
}

