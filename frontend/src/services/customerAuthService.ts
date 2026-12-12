/**
 * Isolated Mock Customer Authentication Service
 * ---------------------------------------------------------------------------
 * IMPORTANT SECURITY NOTICE:
 * No backend authentication server is currently connected. This module isolates
 * all client-side mock authentication interactions so they can later be swapped
 * for real API calls (e.g., JWT/HttpOnly cookie session endpoints).
 *
 * Security hygiene enforced even in mock mode:
 * - Raw passwords are NEVER stored in localStorage or sessionStorage.
 * - Credential verification occurs strictly in-memory for the active tab runtime.
 * - Only non-sensitive profile & session display metadata is persisted to storage.
 */

export interface CustomerProfile {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  provider: 'email' | 'google';
  tier: 'Private Client';
  joinedAt: string;
}

export interface CustomerSession {
  user: CustomerProfile;
  rememberMe: boolean;
  signedInAt: string;
  isMockSession: true;
}

export interface AuthActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  field?: 'email' | 'password' | 'confirmPassword' | 'token';
  data?: T;
}

export interface PasswordRequirementCheck {
  id: 'length' | 'uppercase' | 'lowercase' | 'numberOrSymbol';
  label: string;
  met: boolean;
}

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: '' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  checks: PasswordRequirementCheck[];
}

export interface PasswordResetTokenInfo {
  token: string;
  email: string;
  expiresAt: number;
  used?: boolean;
}

export type ResetTokenStatus = 'valid' | 'expired' | 'invalid';

export const CUSTOMER_SESSION_STORAGE_KEY = 'encripted_client_session_v1';
const CUSTOMER_DIRECTORY_KEY = 'encripted_client_directory_v1';
const RESET_TOKENS_STORAGE_KEY = 'encripted_client_reset_tokens_v1';

/** Non-sensitive demo directory seeded for realistic sign-in & duplicate-email testing */
export const DEMO_CLIENT_EMAIL = 'client@encripted.in';
export const DEMO_CLIENT_PASSCODE_HINT = 'Winter@2026';

const SEEDED_PROFILES: CustomerProfile[] = [
  {
    id: 'pc-001',
    firstName: 'Aarav',
    lastName: 'Mehta',
    fullName: 'Aarav Mehta',
    email: DEMO_CLIENT_EMAIL,
    provider: 'email',
    tier: 'Private Client',
    joinedAt: '2026-09-14',
  },
  {
    id: 'pc-002',
    firstName: 'Ananya',
    lastName: 'Kapoor',
    fullName: 'Ananya Kapoor',
    email: 'ananya.kapoor@designco.in',
    provider: 'email',
    tier: 'Private Client',
    joinedAt: '2026-10-02',
  },
];

/**
 * Ephemeral in-memory credential map (never serialized to localStorage/sessionStorage).
 * Maps lowercase email -> in-memory demo password string for the current browser tab only.
 */
const ephemeralCredentials = new Map<string, string>([
  [DEMO_CLIENT_EMAIL, DEMO_CLIENT_PASSCODE_HINT],
  ['ananya.kapoor@designco.in', DEMO_CLIENT_PASSCODE_HINT],
]);

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function readDirectory(): CustomerProfile[] {
  try {
    const raw = localStorage.getItem(CUSTOMER_DIRECTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CustomerProfile[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Ensure seeded demo profiles remain discoverable
        const existingEmails = new Set(parsed.map((p) => normalizeEmail(p.email)));
        const merged = [...parsed];
        for (const seed of SEEDED_PROFILES) {
          if (!existingEmails.has(normalizeEmail(seed.email))) {
            merged.push(seed);
          }
        }
        return merged;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return [...SEEDED_PROFILES];
}

function writeDirectory(profiles: CustomerProfile[]): void {
  try {
    // Sanitize: guarantee only non-sensitive profile fields are persisted
    const sanitized = profiles.map((p) => ({
      id: p.id,
      firstName: p.firstName,
      lastName: p.lastName,
      fullName: p.fullName,
      email: normalizeEmail(p.email),
      provider: p.provider,
      tier: p.tier,
      joinedAt: p.joinedAt,
    }));
    localStorage.setItem(CUSTOMER_DIRECTORY_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota errors
  }
}

function readResetTokens(): PasswordResetTokenInfo[] {
  try {
    const raw = sessionStorage.getItem(RESET_TOKENS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PasswordResetTokenInfo[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return [];
}

function writeResetTokens(tokens: PasswordResetTokenInfo[]): void {
  try {
    sessionStorage.setItem(RESET_TOKENS_STORAGE_KEY, JSON.stringify(tokens.slice(0, 12)));
  } catch {
    // Ignore storage errors
  }
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks: PasswordRequirementCheck[] = [
    {
      id: 'length',
      label: 'At least 8 characters',
      met: password.length >= 8,
    },
    {
      id: 'uppercase',
      label: 'One uppercase letter (A–Z)',
      met: /[A-Z]/.test(password),
    },
    {
      id: 'lowercase',
      label: 'One lowercase letter (a–z)',
      met: /[a-z]/.test(password),
    },
    {
      id: 'numberOrSymbol',
      label: 'One number or special character',
      met: /[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(password),
    },
  ];

  if (!password) {
    return { score: 0, label: '', checks };
  }

  const metCount = checks.filter((c) => c.met).length as 0 | 1 | 2 | 3 | 4;
  const labels: Record<0 | 1 | 2 | 3 | 4, PasswordStrengthResult['label']> = {
    0: 'Weak',
    1: 'Weak',
    2: 'Fair',
    3: 'Strong',
    4: 'Very Strong',
  };

  return {
    score: metCount,
    label: labels[metCount],
    checks,
  };
}

export const customerAuthService = {
  loadSession(): CustomerSession | null {
    try {
      const persistent = localStorage.getItem(CUSTOMER_SESSION_STORAGE_KEY);
      if (persistent) {
        return JSON.parse(persistent) as CustomerSession;
      }
      const temporary = sessionStorage.getItem(CUSTOMER_SESSION_STORAGE_KEY);
      if (temporary) {
        return JSON.parse(temporary) as CustomerSession;
      }
    } catch {
      // Ignore storage read errors
    }
    return null;
  },

  saveSession(session: CustomerSession): void {
    try {
      if (session.rememberMe) {
        localStorage.setItem(CUSTOMER_SESSION_STORAGE_KEY, JSON.stringify(session));
        sessionStorage.removeItem(CUSTOMER_SESSION_STORAGE_KEY);
      } else {
        sessionStorage.setItem(CUSTOMER_SESSION_STORAGE_KEY, JSON.stringify(session));
        localStorage.removeItem(CUSTOMER_SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage write errors
    }
  },

  clearSession(): void {
    try {
      localStorage.removeItem(CUSTOMER_SESSION_STORAGE_KEY);
      sessionStorage.removeItem(CUSTOMER_SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  },

  async signIn(params: {
    email: string;
    password: string;
    rememberMe: boolean;
  }): Promise<AuthActionResult<CustomerSession>> {
    await delay(520);

    const email = normalizeEmail(params.email);
    const directory = readDirectory();
    const existing = directory.find((p) => normalizeEmail(p.email) === email);

    if (!existing) {
      return {
        ok: false,
        field: 'email',
        error:
          'We could not find a private client account with that email address. Please check the address or create an account.',
      };
    }

    const expectedInMemory = ephemeralCredentials.get(email);
    if (expectedInMemory && params.password !== expectedInMemory) {
      return {
        ok: false,
        field: 'password',
        error:
          'The password entered does not match our records. Please try again or reset your password.',
      };
    }

    // If user created an account in a prior tab (not in current tab memory), allow mock sign-in with any valid-length password
    if (!expectedInMemory && params.password.length < 8) {
      return {
        ok: false,
        field: 'password',
        error: 'Please enter a valid password (at least 8 characters).',
      };
    }

    const session: CustomerSession = {
      user: existing,
      rememberMe: params.rememberMe,
      signedInAt: new Date().toISOString(),
      isMockSession: true,
    };

    this.saveSession(session);
    return { ok: true, data: session };
  },

  async register(params: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }): Promise<AuthActionResult<CustomerSession>> {
    await delay(620);

    const email = normalizeEmail(params.email);
    const directory = readDirectory();

    if (directory.some((p) => normalizeEmail(p.email) === email)) {
      return {
        ok: false,
        field: 'email',
        error:
          'An account with this email address already exists. Sign in instead or recover your password.',
      };
    }

    const firstName = params.firstName.trim();
    const lastName = params.lastName.trim();
    const profile: CustomerProfile = {
      id: `pc-${Date.now().toString(36)}`,
      firstName,
      lastName,
      fullName: `${firstName} ${lastName}`.trim(),
      email,
      provider: 'email',
      tier: 'Private Client',
      joinedAt: new Date().toISOString().slice(0, 10),
    };

    // Store profile metadata only (NO raw password in storage)
    writeDirectory([profile, ...directory]);
    // Keep password strictly in-memory for current tab mock verification
    ephemeralCredentials.set(email, params.password);

    const session: CustomerSession = {
      user: profile,
      rememberMe: true,
      signedInAt: new Date().toISOString(),
      isMockSession: true,
    };
    this.saveSession(session);

    return { ok: true, data: session };
  },

  async signInWithGoogle(): Promise<AuthActionResult<CustomerSession>> {
    await delay(640);

    const email = 'meera.kapoor@gmail.com';
    const directory = readDirectory();
    let profile = directory.find((p) => normalizeEmail(p.email) === email);

    if (!profile) {
      profile = {
        id: 'pc-google-01',
        firstName: 'Meera',
        lastName: 'Kapoor',
        fullName: 'Meera Kapoor',
        email,
        provider: 'google',
        tier: 'Private Client',
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      writeDirectory([profile, ...directory]);
    }

    const session: CustomerSession = {
      user: profile,
      rememberMe: true,
      signedInAt: new Date().toISOString(),
      isMockSession: true,
    };
    this.saveSession(session);

    return { ok: true, data: session };
  },

  async requestPasswordReset(
    emailInput: string,
  ): Promise<AuthActionResult<{ email: string; previewToken: string; expiresInMinutes: number }>> {
    await delay(560);

    const email = normalizeEmail(emailInput);
    const token = `rst_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
    const expiresInMinutes = 15;
    const expiresAt = Date.now() + expiresInMinutes * 60 * 1000;

    const existingTokens = readResetTokens().filter((t) => t.email !== email);
    writeResetTokens([{ token, email, expiresAt, used: false }, ...existingTokens]);

    return {
      ok: true,
      data: {
        email,
        previewToken: token,
        expiresInMinutes,
      },
    };
  },

  validateResetToken(token: string | null | undefined): {
    status: ResetTokenStatus;
    email?: string;
  } {
    if (!token || !token.trim()) {
      return { status: 'invalid' };
    }

    const cleaned = token.trim();
    if (cleaned === 'expired') {
      return { status: 'expired' };
    }
    if (cleaned === 'invalid') {
      return { status: 'invalid' };
    }

    const tokens = readResetTokens();
    const record = tokens.find((t) => t.token === cleaned);
    if (!record) {
      return { status: 'invalid' };
    }
    if (record.used || Date.now() > record.expiresAt) {
      return { status: 'expired', email: record.email };
    }
    return { status: 'valid', email: record.email };
  },

  async resetPassword(params: {
    token: string;
    newPassword: string;
  }): Promise<AuthActionResult<{ email: string }>> {
    await delay(600);

    const validation = this.validateResetToken(params.token);
    if (validation.status === 'expired') {
      return {
        ok: false,
        field: 'token',
        error: 'This password reset link has expired. Please request a fresh recovery link.',
      };
    }
    if (validation.status === 'invalid' || !validation.email) {
      return {
        ok: false,
        field: 'token',
        error: 'This password reset link is invalid or has already been used.',
      };
    }

    // Update ephemeral in-memory credential only (never stored in localStorage)
    ephemeralCredentials.set(normalizeEmail(validation.email), params.newPassword);

    // Mark token used so reusing the same link shows expired/used state
    const updatedTokens = readResetTokens().map((t) =>
      t.token === params.token ? { ...t, used: true } : t,
    );
    writeResetTokens(updatedTokens);

    return { ok: true, data: { email: validation.email } };
  },

  verifyCurrentPassword(emailInput: string, currentPassword: string): boolean {
    const email = normalizeEmail(emailInput);
    const expected = ephemeralCredentials.get(email);
    if (expected) {
      return currentPassword === expected;
    }
    return currentPassword.length >= 8;
  },

  changePasswordInMemory(
    emailInput: string,
    currentPassword: string,
    newPassword: string,
  ): AuthActionResult {
    const email = normalizeEmail(emailInput);
    if (!this.verifyCurrentPassword(email, currentPassword)) {
      return {
        ok: false,
        field: 'password',
        error: 'Current password is incorrect. Please check and try again.',
      };
    }
    if (currentPassword === newPassword) {
      return {
        ok: false,
        field: 'password',
        error: 'New password must be different from your current password.',
      };
    }
    // Ephemeral in-memory update only — raw passwords NEVER touch localStorage
    ephemeralCredentials.set(email, newPassword);
    return { ok: true };
  },

  updateProfileMetadata(
    customerId: string,
    updates: { firstName?: string; lastName?: string; email?: string },
  ): CustomerSession | null {
    const session = this.loadSession();
    if (!session || session.user.id !== customerId) return null;

    const oldEmail = normalizeEmail(session.user.email);
    const nextFirstName = updates.firstName?.trim() || session.user.firstName;
    const nextLastName = updates.lastName?.trim() || session.user.lastName;
    const nextEmail = updates.email ? normalizeEmail(updates.email) : oldEmail;

    // Preserve ephemeral in-memory credential mapping if email changed
    if (nextEmail !== oldEmail && ephemeralCredentials.has(oldEmail)) {
      const cred = ephemeralCredentials.get(oldEmail)!;
      ephemeralCredentials.delete(oldEmail);
      ephemeralCredentials.set(nextEmail, cred);
    }

    const updatedProfile: CustomerProfile = {
      ...session.user,
      firstName: nextFirstName,
      lastName: nextLastName,
      fullName: `${nextFirstName} ${nextLastName}`.trim(),
      email: nextEmail,
    };

    const directory = readDirectory().map((p) =>
      p.id === customerId ? updatedProfile : p,
    );
    writeDirectory(directory);

    const updatedSession: CustomerSession = {
      ...session,
      user: updatedProfile,
    };
    this.saveSession(updatedSession);
    return updatedSession;
  },
};
