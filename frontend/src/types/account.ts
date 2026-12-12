import type { Order } from '../admin/types/admin';

export type CustomerAppearancePreference = 'store' | 'light' | 'dark';

export type AccountSectionSlug =
  | 'overview'
  | 'profile'
  | 'orders'
  | 'wishlist'
  | 'addresses'
  | 'payments'
  | 'settings';

export interface CustomerAccountProfile {
  customerId: string;
  firstName: string;
  lastName: string;
  email: string;
  emailVerified: boolean;
  phone: string;
  tier: 'Private Client';
  provider: 'email' | 'google';
  joinedAt: string;
  updatedAt: string;
}

export interface CustomerAddress {
  id: string;
  customerId: string;
  label: 'Home' | 'Work' | 'Other';
  fullName: string;
  phone: string;
  houseNumber: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  updatedAt: string;
}

export type CustomerAddressInput = Omit<CustomerAddress, 'id' | 'customerId' | 'updatedAt'>;

export type PreferredPaymentMethod = 'upi' | 'cards' | 'netbanking' | 'cod';

export interface SavedPaymentInstrument {
  id: string;
  type: 'upi' | 'card_token';
  label: string;
  maskedIdentifier: string;
  isDefault: boolean;
  addedAt: string;
}

export interface CustomerPaymentPreferences {
  preferredMethod: PreferredPaymentMethod;
  savedInstruments: SavedPaymentInstrument[];
  gstInvoiceEnabled: boolean;
  gstin?: string;
  billingSameAsShipping: boolean;
  updatedAt: string;
}

export interface CustomerNotificationPreferences {
  orderUpdates: boolean;
  newArrivals: boolean;
  privateSales: boolean;
  editorialStories: boolean;
  smsDeliveryAlerts: boolean;
}

export interface CustomerPrivacyPreferences {
  personalizedRecommendations: boolean;
  browsingAnalytics: boolean;
  thirdPartyMarketing: boolean;
  lastExportRequestedAt?: string;
}

export interface AccountDeletionRequest {
  requested: boolean;
  requestedAt?: string;
  scheduledFor?: string;
  reason?: string;
  status: 'none' | 'pending_review';
}

export interface CustomerAccountSettings {
  appearance: CustomerAppearancePreference;
  notifications: CustomerNotificationPreferences;
  shoppingInterests: string[];
  preferredFit: 'Relaxed' | 'Tailored' | 'Oversized';
  privacy: CustomerPrivacyPreferences;
  deletionRequest: AccountDeletionRequest;
  updatedAt: string;
}

export interface EmailVerificationChallenge {
  challengeId: string;
  newEmail: string;
  expiresInMinutes: number;
  /** Only populated in local preview mode when no email backend is configured */
  previewCode?: string;
}

export interface ApiResult<T = undefined> {
  ok: boolean;
  data?: T;
  error?: string;
  statusCode?: number;
  source: 'backend-api' | 'local-preview';
}

export interface AccountApiEndpointSpec {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  purpose: string;
  authRequirement: string;
}

/**
 * Typed Backend Contract for the Customer Account System.
 * All endpoints MUST authenticate the caller via HttpOnly session cookie or
 * verified Bearer JWT and enforce `req.user.id === resource.customerId`.
 */
export interface CustomerAccountApiContract {
  readonly mode: 'backend-api' | 'local-preview';
  readonly baseUrl: string | null;
  readonly endpoints: readonly AccountApiEndpointSpec[];

  getProfile(customerId: string, fallback: {
    firstName: string;
    lastName: string;
    email: string;
    provider: 'email' | 'google';
    joinedAt: string;
  }): Promise<ApiResult<CustomerAccountProfile>>;

  updateProfile(
    customerId: string,
    payload: { firstName: string; lastName: string; phone: string },
  ): Promise<ApiResult<CustomerAccountProfile>>;

  requestEmailVerification(
    customerId: string,
    payload: { newEmail: string; currentPassword: string },
  ): Promise<ApiResult<EmailVerificationChallenge>>;

  confirmEmailChange(
    customerId: string,
    payload: { challengeId: string; verificationCode: string },
  ): Promise<ApiResult<CustomerAccountProfile>>;

  getOrders(customerId: string, customerEmail: string, storefrontOrders: Order[]): Promise<ApiResult<Order[]>>;

  getAddresses(customerId: string): Promise<ApiResult<CustomerAddress[]>>;
  createAddress(customerId: string, input: CustomerAddressInput): Promise<ApiResult<CustomerAddress[]>>;
  updateAddress(
    customerId: string,
    addressId: string,
    input: CustomerAddressInput,
  ): Promise<ApiResult<CustomerAddress[]>>;
  deleteAddress(customerId: string, addressId: string): Promise<ApiResult<CustomerAddress[]>>;
  setDefaultAddress(customerId: string, addressId: string): Promise<ApiResult<CustomerAddress[]>>;

  getPaymentPreferences(customerId: string): Promise<ApiResult<CustomerPaymentPreferences>>;
  updatePaymentPreferences(
    customerId: string,
    payload: Partial<Omit<CustomerPaymentPreferences, 'updatedAt'>>,
  ): Promise<ApiResult<CustomerPaymentPreferences>>;

  getSettings(customerId: string): Promise<ApiResult<CustomerAccountSettings>>;
  updateSettings(
    customerId: string,
    payload: Partial<Omit<CustomerAccountSettings, 'updatedAt'>>,
  ): Promise<ApiResult<CustomerAccountSettings>>;

  changePassword(
    customerId: string,
    email: string,
    payload: { currentPassword: string; newPassword: string },
  ): Promise<ApiResult<{ updatedAt: string }>>;

  requestDataExport(customerId: string): Promise<ApiResult<{ requestedAt: string }>>;

  requestAccountDeletion(
    customerId: string,
    payload: { confirmationText: string; reason?: string },
  ): Promise<ApiResult<AccountDeletionRequest>>;

  cancelAccountDeletion(customerId: string): Promise<ApiResult<AccountDeletionRequest>>;
}
