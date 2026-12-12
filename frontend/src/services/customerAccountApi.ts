import type { Order } from '../admin/types/admin';
import type {
  AccountApiEndpointSpec,
  AccountDeletionRequest,
  ApiResult,
  CustomerAccountApiContract,
  CustomerAccountProfile,
  CustomerAccountSettings,
  CustomerAddress,
  CustomerAddressInput,
  CustomerPaymentPreferences,
  EmailVerificationChallenge,
} from '../types/account';
import { customerAuthService, DEMO_CLIENT_EMAIL } from './customerAuthService';

/**
 * Typed REST Endpoint Specification for Backend Integration.
 * Configure `VITE_API_BASE_URL` (e.g. `https://api.encripted.in`) to switch
 * automatically from local-preview mode to real backend HTTP requests.
 */
export const CUSTOMER_ACCOUNT_ENDPOINTS: readonly AccountApiEndpointSpec[] = [
  {
    method: 'GET',
    path: '/api/v1/account/profile',
    purpose: 'Fetch authenticated customer profile',
    authRequirement: 'Session cookie / JWT; scoped strictly to req.user.id',
  },
  {
    method: 'PATCH',
    path: '/api/v1/account/profile',
    purpose: 'Update first name, last name, and phone number',
    authRequirement: 'Authenticated customer; own record only',
  },
  {
    method: 'POST',
    path: '/api/v1/account/email/request-verification',
    purpose: 'Verify current password & dispatch OTP/link to new email',
    authRequirement: 'Authenticated customer + re-verified password',
  },
  {
    method: 'POST',
    path: '/api/v1/account/email/confirm',
    purpose: 'Confirm verification code and commit email change',
    authRequirement: 'Authenticated customer + signed single-use challenge',
  },
  {
    method: 'GET',
    path: '/api/v1/account/orders',
    purpose: 'List orders belonging exclusively to authenticated customer',
    authRequirement: 'Authenticated customer; WHERE customer_id = req.user.id',
  },
  {
    method: 'GET',
    path: '/api/v1/account/addresses',
    purpose: 'List customer address book',
    authRequirement: 'Authenticated customer; own records only',
  },
  {
    method: 'POST',
    path: '/api/v1/account/addresses',
    purpose: 'Create new shipping address',
    authRequirement: 'Authenticated customer; customerId set server-side',
  },
  {
    method: 'PATCH',
    path: '/api/v1/account/addresses/:id',
    purpose: 'Edit existing customer address',
    authRequirement: 'Authenticated customer; ownership verified server-side',
  },
  {
    method: 'DELETE',
    path: '/api/v1/account/addresses/:id',
    purpose: 'Remove customer address',
    authRequirement: 'Authenticated customer; ownership verified server-side',
  },
  {
    method: 'POST',
    path: '/api/v1/account/addresses/:id/default',
    purpose: 'Mark a single address as default shipping destination',
    authRequirement: 'Authenticated customer; atomic DB transaction',
  },
  {
    method: 'GET',
    path: '/api/v1/account/payment-preferences',
    purpose: 'Fetch non-sensitive payment method preferences & gateway tokens',
    authRequirement: 'Authenticated customer; no raw PAN/CVV ever stored',
  },
  {
    method: 'PATCH',
    path: '/api/v1/account/payment-preferences',
    purpose: 'Update preferred payment method, masked UPI handle, or GST billing',
    authRequirement: 'Authenticated customer; gateway-tokenized instruments only',
  },
  {
    method: 'GET',
    path: '/api/v1/account/settings',
    purpose: 'Fetch notification, interest, privacy, and appearance settings',
    authRequirement: 'Authenticated customer; own settings only',
  },
  {
    method: 'PATCH',
    path: '/api/v1/account/settings',
    purpose: 'Persist customer-specific settings & personal appearance preference',
    authRequirement: 'Authenticated customer; never mutates global store theme',
  },
  {
    method: 'POST',
    path: '/api/v1/account/password/change',
    purpose: 'Verify current password hash and update to new bcrypt/Argon2 hash',
    authRequirement: 'Authenticated customer + server-side password verification',
  },
  {
    method: 'POST',
    path: '/api/v1/account/privacy/export',
    purpose: 'Enqueue GDPR/DPDP personal data archive export',
    authRequirement: 'Authenticated customer; rate-limited',
  },
  {
    method: 'POST',
    path: '/api/v1/account/delete-request',
    purpose: 'Submit verified account deletion request with grace window',
    authRequirement: 'Authenticated customer + explicit confirmation',
  },
] as const;

const API_BASE_URL: string | null =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL
    ? String(import.meta.env.VITE_API_BASE_URL).replace(/\/$/, '')
    : null;

const ACCOUNT_DATA_KEY_PREFIX = 'encripted_customer_account_v1::';

interface LocalCustomerBucket {
  profile: CustomerAccountProfile;
  addresses: CustomerAddress[];
  payments: CustomerPaymentPreferences;
  settings: CustomerAccountSettings;
}

interface PendingEmailChallenge {
  challengeId: string;
  customerId: string;
  newEmail: string;
  code: string;
  expiresAt: number;
}

/** Ephemeral in-memory email verification challenges (never persisted with secrets) */
const pendingEmailChallenges = new Map<string, PendingEmailChallenge>();

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function getBucketKey(customerId: string): string {
  return `${ACCOUNT_DATA_KEY_PREFIX}${customerId}`;
}

function buildDefaultBucket(
  customerId: string,
  fallback: {
    firstName: string;
    lastName: string;
    email: string;
    provider: 'email' | 'google';
    joinedAt: string;
  },
): LocalCustomerBucket {
  const today = new Date().toISOString().slice(0, 10);
  const isDemoClient = fallback.email.toLowerCase() === DEMO_CLIENT_EMAIL.toLowerCase();

  const addresses: CustomerAddress[] = isDemoClient
    ? [
        {
          id: `addr-${customerId}-1`,
          customerId,
          label: 'Home',
          fullName: `${fallback.firstName} ${fallback.lastName}`.trim(),
          phone: '+91 98201 44210',
          houseNumber: '402, Sea Breeze',
          street: 'Pali Hill, Bandra West',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400050',
          country: 'India',
          isDefault: true,
          updatedAt: today,
        },
        {
          id: `addr-${customerId}-2`,
          customerId,
          label: 'Work',
          fullName: `${fallback.firstName} ${fallback.lastName}`.trim(),
          phone: '+91 98201 44210',
          houseNumber: 'Suite 1104, One BKC',
          street: 'G Block, Bandra Kurla Complex',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400051',
          country: 'India',
          isDefault: false,
          updatedAt: today,
        },
      ]
    : [];

  return {
    profile: {
      customerId,
      firstName: fallback.firstName,
      lastName: fallback.lastName,
      email: fallback.email,
      emailVerified: true,
      phone: isDemoClient ? '+91 98201 44210' : '',
      tier: 'Private Client',
      provider: fallback.provider,
      joinedAt: fallback.joinedAt,
      updatedAt: today,
    },
    addresses,
    payments: {
      preferredMethod: 'upi',
      savedInstruments: isDemoClient
        ? [
            {
              id: 'pm-upi-1',
              type: 'upi',
              label: 'Primary UPI Handle',
              maskedIdentifier: 'aarav••••@okhdfcbank',
              isDefault: true,
              addedAt: '2026-10-12',
            },
          ]
        : [],
      gstInvoiceEnabled: false,
      gstin: '',
      billingSameAsShipping: true,
      updatedAt: today,
    },
    settings: {
      appearance: 'store',
      notifications: {
        orderUpdates: true,
        newArrivals: true,
        privateSales: true,
        editorialStories: false,
        smsDeliveryAlerts: true,
      },
      shoppingInterests: isDemoClient
        ? ['Men', 'Outerwear', 'Knitwear', 'Monochrome Essentials']
        : ['Outerwear', 'Knitwear'],
      preferredFit: 'Relaxed',
      privacy: {
        personalizedRecommendations: true,
        browsingAnalytics: false,
        thirdPartyMarketing: false,
      },
      deletionRequest: {
        requested: false,
        status: 'none',
      },
      updatedAt: today,
    },
  };
}

function readBucket(
  customerId: string,
  fallback?: {
    firstName: string;
    lastName: string;
    email: string;
    provider: 'email' | 'google';
    joinedAt: string;
  },
): LocalCustomerBucket {
  try {
    const raw = localStorage.getItem(getBucketKey(customerId));
    if (raw) {
      const parsed = JSON.parse(raw) as LocalCustomerBucket;
      if (parsed && parsed.profile && parsed.profile.customerId === customerId) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors
  }

  const created = buildDefaultBucket(
    customerId,
    fallback ?? {
      firstName: 'Private',
      lastName: 'Client',
      email: 'client@encripted.in',
      provider: 'email',
      joinedAt: new Date().toISOString().slice(0, 10),
    },
  );
  writeBucket(customerId, created);
  return created;
}

function writeBucket(customerId: string, bucket: LocalCustomerBucket): void {
  try {
    localStorage.setItem(getBucketKey(customerId), JSON.stringify(bucket));
  } catch {
    // Ignore storage write errors
  }
}

/** Demo-scoped orders shown ONLY to the seeded demo private client (`client@encripted.in`) */
const DEMO_CLIENT_ORDERS: Order[] = [
  {
    id: 'ENC-2026-8419',
    customerId: 'pc-001',
    customerName: 'Aarav Mehta',
    customerEmail: DEMO_CLIENT_EMAIL,
    customerPhone: '+91 98201 44210',
    shippingAddress: '402, Sea Breeze, Pali Hill, Bandra West, Mumbai, Maharashtra 400050, India',
    orderDate: '2026-12-03',
    items: [
      {
        productId: 'enc-01',
        name: 'Architectural Wool Overcoat',
        sku: 'ENC-W26-001-OBS-L',
        image: '/images/prod-wool-coat.jpg',
        size: 'L',
        colorName: 'Obsidian Black',
        quantity: 1,
        unitPrice: 18990,
      },
      {
        productId: 'enc-02',
        name: 'Premium Knitted Sweater',
        sku: 'ENC-W26-002-WAR-L',
        image: '/images/prod-knitted-sweater.jpg',
        size: 'L',
        colorName: 'Warm Ivory',
        quantity: 1,
        unitPrice: 7490,
      },
    ],
    subtotal: 26480,
    shipping: 0,
    tax: 3178,
    discount: 2648,
    total: 27010,
    paymentMethod: 'Razorpay UPI',
    paymentStatus: 'Paid',
    fulfillmentStatus: 'Shipped',
    courier: 'BlueDart Express Air',
    trackingNumber: 'BD890452319IN',
  },
  {
    id: 'ENC-2026-8354',
    customerId: 'pc-001',
    customerName: 'Aarav Mehta',
    customerEmail: DEMO_CLIENT_EMAIL,
    customerPhone: '+91 98201 44210',
    shippingAddress: 'Suite 1104, One BKC, Bandra Kurla Complex, Mumbai, Maharashtra 400051, India',
    orderDate: '2026-11-18',
    items: [
      {
        productId: 'enc-05',
        name: 'Classic Turtleneck',
        sku: 'ENC-W26-005-OBS-L',
        image: '/images/prod-turtleneck.jpg',
        size: 'L',
        colorName: 'Obsidian Black',
        quantity: 1,
        unitPrice: 6290,
      },
    ],
    subtotal: 6290,
    shipping: 0,
    tax: 755,
    discount: 0,
    total: 7045,
    paymentMethod: 'Card',
    paymentStatus: 'Paid',
    fulfillmentStatus: 'Delivered',
    courier: 'Delhivery Air',
    trackingNumber: 'DLV661042819',
  },
];

async function httpRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResult<T>> {
  if (!API_BASE_URL) {
    return {
      ok: false,
      error: 'Backend API base URL is not configured.',
      statusCode: 503,
      source: 'backend-api',
    };
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
    });

    const contentType = response.headers.get('content-type') || '';
    const body = contentType.includes('application/json') ? await response.json() : null;

    if (!response.ok) {
      return {
        ok: false,
        statusCode: response.status,
        error:
          (body && typeof body.message === 'string' && body.message) ||
          `Request failed with status ${response.status}.`,
        source: 'backend-api',
      };
    }

    return {
      ok: true,
      statusCode: response.status,
      data: body as T,
      source: 'backend-api',
    };
  } catch (err) {
    return {
      ok: false,
      statusCode: 0,
      error: err instanceof Error ? err.message : 'Unable to reach account server.',
      source: 'backend-api',
    };
  }
}

export const customerAccountApi: CustomerAccountApiContract = {
  mode: API_BASE_URL ? 'backend-api' : 'local-preview',
  baseUrl: API_BASE_URL,
  endpoints: CUSTOMER_ACCOUNT_ENDPOINTS,

  async getProfile(customerId, fallback) {
    if (API_BASE_URL) {
      return httpRequest<CustomerAccountProfile>('/api/v1/account/profile');
    }
    await delay(180);
    const bucket = readBucket(customerId, fallback);
    return { ok: true, data: bucket.profile, source: 'local-preview' };
  },

  async updateProfile(customerId, payload) {
    if (API_BASE_URL) {
      return httpRequest<CustomerAccountProfile>('/api/v1/account/profile', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
    }
    await delay(420);
    const bucket = readBucket(customerId);
    const updated: CustomerAccountProfile = {
      ...bucket.profile,
      firstName: payload.firstName.trim(),
      lastName: payload.lastName.trim(),
      phone: payload.phone.trim(),
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    writeBucket(customerId, { ...bucket, profile: updated });
    return { ok: true, data: updated, source: 'local-preview' };
  },

  async requestEmailVerification(customerId, payload) {
    if (API_BASE_URL) {
      return httpRequest<EmailVerificationChallenge>(
        '/api/v1/account/email/request-verification',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      );
    }
    await delay(500);
    const bucket = readBucket(customerId);
    const cleanNewEmail = payload.newEmail.trim().toLowerCase();

    if (cleanNewEmail === bucket.profile.email.toLowerCase()) {
      return {
        ok: false,
        error: 'The new email address matches your current verified email.',
        source: 'local-preview',
      };
    }

    const passwordValid = customerAuthService.verifyCurrentPassword(
      bucket.profile.email,
      payload.currentPassword,
    );
    if (!passwordValid) {
      return {
        ok: false,
        error: 'Current password could not be verified. Please re-enter your password.',
        source: 'local-preview',
      };
    }

    const challengeId = `emc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const code = String(Math.floor(100000 + Math.random() * 900000));
    pendingEmailChallenges.set(challengeId, {
      challengeId,
      customerId,
      newEmail: cleanNewEmail,
      code,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    return {
      ok: true,
      data: {
        challengeId,
        newEmail: cleanNewEmail,
        expiresInMinutes: 10,
        previewCode: code,
      },
      source: 'local-preview',
    };
  },

  async confirmEmailChange(customerId, payload) {
    if (API_BASE_URL) {
      return httpRequest<CustomerAccountProfile>('/api/v1/account/email/confirm', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    await delay(460);
    const challenge = pendingEmailChallenges.get(payload.challengeId);
    if (!challenge || challenge.customerId !== customerId) {
      return {
        ok: false,
        error: 'Verification challenge not found or unauthorized. Please start again.',
        source: 'local-preview',
      };
    }
    if (Date.now() > challenge.expiresAt) {
      pendingEmailChallenges.delete(payload.challengeId);
      return {
        ok: false,
        error: 'Verification code expired. Please request a fresh code.',
        source: 'local-preview',
      };
    }
    if (payload.verificationCode.trim() !== challenge.code) {
      return {
        ok: false,
        error: 'Incorrect verification code. Check the 6-digit code and try again.',
        source: 'local-preview',
      };
    }

    const bucket = readBucket(customerId);
    const updated: CustomerAccountProfile = {
      ...bucket.profile,
      email: challenge.newEmail,
      emailVerified: true,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    writeBucket(customerId, { ...bucket, profile: updated });
    pendingEmailChallenges.delete(payload.challengeId);

    return { ok: true, data: updated, source: 'local-preview' };
  },

  async getOrders(customerId, customerEmail, storefrontOrders) {
    if (API_BASE_URL) {
      return httpRequest<Order[]>('/api/v1/account/orders');
    }
    await delay(200);
    const normalizedEmail = customerEmail.trim().toLowerCase();

    // Enforce strict customer isolation: filter ONLY orders matching this customer's email/id
    const ownStorefrontOrders = storefrontOrders.filter(
      (o) =>
        o.customerEmail.trim().toLowerCase() === normalizedEmail ||
        o.customerId === customerId,
    );

    const seededForDemo =
      normalizedEmail === DEMO_CLIENT_EMAIL.toLowerCase() ? DEMO_CLIENT_ORDERS : [];

    // Deduplicate by order ID while preserving newest first
    const byId = new Map<string, Order>();
    for (const ord of [...ownStorefrontOrders, ...seededForDemo]) {
      if (!byId.has(ord.id)) {
        byId.set(ord.id, ord);
      }
    }

    const sorted = Array.from(byId.values()).sort((a, b) =>
      b.orderDate.localeCompare(a.orderDate),
    );
    return { ok: true, data: sorted, source: 'local-preview' };
  },

  async getAddresses(customerId) {
    if (API_BASE_URL) {
      return httpRequest<CustomerAddress[]>('/api/v1/account/addresses');
    }
    await delay(180);
    const bucket = readBucket(customerId);
    return { ok: true, data: bucket.addresses, source: 'local-preview' };
  },

  async createAddress(customerId, input: CustomerAddressInput) {
    if (API_BASE_URL) {
      return httpRequest<CustomerAddress[]>('/api/v1/account/addresses', {
        method: 'POST',
        body: JSON.stringify(input),
      });
    }
    await delay(360);
    const bucket = readBucket(customerId);
    const shouldBeDefault = input.isDefault || bucket.addresses.length === 0;
    const newAddr: CustomerAddress = {
      ...input,
      id: `addr-${Date.now().toString(36)}`,
      customerId,
      isDefault: shouldBeDefault,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    const nextAddresses = [
      newAddr,
      ...bucket.addresses.map((a) => (shouldBeDefault ? { ...a, isDefault: false } : a)),
    ];
    writeBucket(customerId, { ...bucket, addresses: nextAddresses });
    return { ok: true, data: nextAddresses, source: 'local-preview' };
  },

  async updateAddress(customerId, addressId, input) {
    if (API_BASE_URL) {
      return httpRequest<CustomerAddress[]>(`/api/v1/account/addresses/${addressId}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      });
    }
    await delay(360);
    const bucket = readBucket(customerId);
    const target = bucket.addresses.find((a) => a.id === addressId && a.customerId === customerId);
    if (!target) {
      return { ok: false, error: 'Address not found.', source: 'local-preview' };
    }
    const nextAddresses = bucket.addresses.map((a) => {
      if (a.id === addressId) {
        return {
          ...a,
          ...input,
          updatedAt: new Date().toISOString().slice(0, 10),
        };
      }
      return input.isDefault ? { ...a, isDefault: false } : a;
    });
    // Ensure at least one default remains if list is non-empty
    if (nextAddresses.length > 0 && !nextAddresses.some((a) => a.isDefault)) {
      nextAddresses[0] = { ...nextAddresses[0], isDefault: true };
    }
    writeBucket(customerId, { ...bucket, addresses: nextAddresses });
    return { ok: true, data: nextAddresses, source: 'local-preview' };
  },

  async deleteAddress(customerId, addressId) {
    if (API_BASE_URL) {
      return httpRequest<CustomerAddress[]>(`/api/v1/account/addresses/${addressId}`, {
        method: 'DELETE',
      });
    }
    await delay(300);
    const bucket = readBucket(customerId);
    const remaining = bucket.addresses.filter(
      (a) => !(a.id === addressId && a.customerId === customerId),
    );
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    writeBucket(customerId, { ...bucket, addresses: remaining });
    return { ok: true, data: remaining, source: 'local-preview' };
  },

  async setDefaultAddress(customerId, addressId) {
    if (API_BASE_URL) {
      return httpRequest<CustomerAddress[]>(`/api/v1/account/addresses/${addressId}/default`, {
        method: 'POST',
      });
    }
    await delay(260);
    const bucket = readBucket(customerId);
    const nextAddresses = bucket.addresses.map((a) => ({
      ...a,
      isDefault: a.id === addressId && a.customerId === customerId,
    }));
    writeBucket(customerId, { ...bucket, addresses: nextAddresses });
    return { ok: true, data: nextAddresses, source: 'local-preview' };
  },

  async getPaymentPreferences(customerId) {
    if (API_BASE_URL) {
      return httpRequest<CustomerPaymentPreferences>('/api/v1/account/payment-preferences');
    }
    await delay(180);
    const bucket = readBucket(customerId);
    return { ok: true, data: bucket.payments, source: 'local-preview' };
  },

  async updatePaymentPreferences(customerId, payload) {
    if (API_BASE_URL) {
      return httpRequest<CustomerPaymentPreferences>('/api/v1/account/payment-preferences', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
    }
    await delay(360);
    const bucket = readBucket(customerId);
    const nextPayments: CustomerPaymentPreferences = {
      ...bucket.payments,
      ...payload,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    writeBucket(customerId, { ...bucket, payments: nextPayments });
    return { ok: true, data: nextPayments, source: 'local-preview' };
  },

  async getSettings(customerId) {
    if (API_BASE_URL) {
      return httpRequest<CustomerAccountSettings>('/api/v1/account/settings');
    }
    await delay(180);
    const bucket = readBucket(customerId);
    return { ok: true, data: bucket.settings, source: 'local-preview' };
  },

  async updateSettings(customerId, payload) {
    if (API_BASE_URL) {
      return httpRequest<CustomerAccountSettings>('/api/v1/account/settings', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
    }
    await delay(320);
    const bucket = readBucket(customerId);
    const nextSettings: CustomerAccountSettings = {
      ...bucket.settings,
      ...payload,
      notifications: {
        ...bucket.settings.notifications,
        ...(payload.notifications ?? {}),
      },
      privacy: {
        ...bucket.settings.privacy,
        ...(payload.privacy ?? {}),
      },
      deletionRequest: {
        ...bucket.settings.deletionRequest,
        ...(payload.deletionRequest ?? {}),
      },
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    writeBucket(customerId, { ...bucket, settings: nextSettings });
    return { ok: true, data: nextSettings, source: 'local-preview' };
  },

  async changePassword(_customerId, email, payload) {
    if (API_BASE_URL) {
      return httpRequest<{ updatedAt: string }>('/api/v1/account/password/change', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    await delay(520);
    const result = customerAuthService.changePasswordInMemory(
      email,
      payload.currentPassword,
      payload.newPassword,
    );
    if (!result.ok) {
      return {
        ok: false,
        error: result.error ?? 'Unable to update password.',
        source: 'local-preview',
      };
    }
    return {
      ok: true,
      data: { updatedAt: new Date().toISOString() },
      source: 'local-preview',
    };
  },

  async requestDataExport(customerId) {
    if (API_BASE_URL) {
      return httpRequest<{ requestedAt: string }>('/api/v1/account/privacy/export', {
        method: 'POST',
      });
    }
    await delay(420);
    const requestedAt = new Date().toISOString().slice(0, 10);
    const bucket = readBucket(customerId);
    writeBucket(customerId, {
      ...bucket,
      settings: {
        ...bucket.settings,
        privacy: {
          ...bucket.settings.privacy,
          lastExportRequestedAt: requestedAt,
        },
        updatedAt: requestedAt,
      },
    });
    return { ok: true, data: { requestedAt }, source: 'local-preview' };
  },

  async requestAccountDeletion(customerId, payload) {
    if (API_BASE_URL) {
      return httpRequest<AccountDeletionRequest>('/api/v1/account/delete-request', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    await delay(500);
    if (payload.confirmationText.trim().toUpperCase() !== 'DELETE') {
      return {
        ok: false,
        error: 'Please type DELETE to confirm your account deletion request.',
        source: 'local-preview',
      };
    }
    const now = new Date();
    const scheduled = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
    const reqState: AccountDeletionRequest = {
      requested: true,
      requestedAt: now.toISOString().slice(0, 10),
      scheduledFor: scheduled.toISOString().slice(0, 10),
      reason: payload.reason?.trim() || undefined,
      status: 'pending_review',
    };
    const bucket = readBucket(customerId);
    writeBucket(customerId, {
      ...bucket,
      settings: {
        ...bucket.settings,
        deletionRequest: reqState,
        updatedAt: now.toISOString().slice(0, 10),
      },
    });
    return { ok: true, data: reqState, source: 'local-preview' };
  },

  async cancelAccountDeletion(customerId) {
    if (API_BASE_URL) {
      return httpRequest<AccountDeletionRequest>('/api/v1/account/delete-request', {
        method: 'DELETE',
      });
    }
    await delay(300);
    const reqState: AccountDeletionRequest = { requested: false, status: 'none' };
    const bucket = readBucket(customerId);
    writeBucket(customerId, {
      ...bucket,
      settings: {
        ...bucket.settings,
        deletionRequest: reqState,
        updatedAt: new Date().toISOString().slice(0, 10),
      },
    });
    return { ok: true, data: reqState, source: 'local-preview' };
  },
};
