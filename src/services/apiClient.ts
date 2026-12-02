import type { AdminDashboardSnapshot, AttachedDocumentMeta, BookingRequest, DeliveryRatesConfig, FulfillmentMode, OrderStatus, PaymentMethod, PaymentStatus, PricingApprovalStatus, PricingMasterItem, PricingType, PublicDeliveryRates, PublicPricingItem } from '../types.ts';
import {
  INITIAL_PRICING_TIMESTAMP,
  createInitialDeliveryRates,
  createInitialPricingMaster,
  isPublishedLiveStatus,
  toPublicDeliveryRates,
  toPublicPricingItem,
} from '../data/pricingMaster';
import {
  loadStoredDeliveryRates,
  loadStoredPricingMaster,
  loadStoredPublicPricing,
  saveStoredPublicPricing,
} from '../utils/storage';

export interface PublicPricingResponse {
  items: PublicPricingItem[];
  deliveryRates: PublicDeliveryRates;
  fromServer: boolean;
}

export interface CreateBookingPayload {
  serviceId: string;
  pricingItemId: string;
  customerName: string;
  phone: string;
  location: string;
  address: string;
  pinCode: string;
  landmark: string;
  preferredDate: string;
  preferredTime: string;
  fulfillmentMode: FulfillmentMode;
  paymentMethod: PaymentMethod;
  notes: string;
  attachedDocs?: AttachedDocumentMeta[];
}

export interface AdminAuthStatus {
  configured: boolean;
  source: 'env_secret' | 'first_run_claimed' | 'unconfigured';
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function getFallbackPublicPricing(): PublicPricingResponse {
  const stored = loadStoredPublicPricing();
  if (stored) {
    return {
      items: stored.items,
      deliveryRates: stored.deliveryRates,
      fromServer: false,
    };
  }
  return {
    items: createInitialPricingMaster().map(toPublicPricingItem),
    deliveryRates: toPublicDeliveryRates(createInitialDeliveryRates()),
    fromServer: false,
  };
}

export async function fetchPublicPricing(): Promise<PublicPricingResponse> {
  try {
    const res = await fetch('/api/public/pricing', {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return getFallbackPublicPricing();
    }
    const data = (await res.json()) as {
      items: PublicPricingItem[];
      deliveryRates: PublicDeliveryRates;
    };

    // Preserve any locally persisted Published Live items if a server container restarted
    const storedMaster = loadStoredPricingMaster();
    const storedMasterById = new Map((storedMaster || []).map((item) => [item.id, item]));
    const initialTs = Date.parse(INITIAL_PRICING_TIMESTAMP);

    const mergedItems: PublicPricingItem[] = data.items.map((serverItem) => {
      if (serverItem.isApproved) return serverItem;
      const localMaster = storedMasterById.get(serverItem.id);
      if (
        localMaster &&
        isPublishedLiveStatus(localMaster.status) &&
        Date.parse(localMaster.updatedAt) > initialTs
      ) {
        return toPublicPricingItem(localMaster);
      }
      return serverItem;
    });

    let mergedDeliveryRates = data.deliveryRates;
    if (!mergedDeliveryRates.isApproved) {
      const storedDelivery = loadStoredDeliveryRates();
      if (
        storedDelivery &&
        isPublishedLiveStatus(storedDelivery.status) &&
        Date.parse(storedDelivery.updatedAt) > initialTs
      ) {
        mergedDeliveryRates = toPublicDeliveryRates(storedDelivery);
      }
    }

    saveStoredPublicPricing(mergedItems, mergedDeliveryRates);
    return {
      items: mergedItems,
      deliveryRates: mergedDeliveryRates,
      fromServer: true,
    };
  } catch {
    return getFallbackPublicPricing();
  }
}

export async function submitBookingToServer(
  payload: CreateBookingPayload
): Promise<{ booking: BookingRequest; syncedToServer: boolean }> {
  const res = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse<{ booking: BookingRequest }>(res);
  return { booking: data.booking, syncedToServer: true };
}

export async function trackBookingOnServer(
  bookingId: string,
  phone?: string
): Promise<{ booking: BookingRequest; phoneVerified: boolean } | null> {
  const params = new URLSearchParams({ bookingId: bookingId.trim() });
  if (phone && phone.replace(/\D/g, '').length === 10) {
    params.set('phone', phone.replace(/\D/g, ''));
  }
  try {
    const res = await fetch(`/api/bookings/track?${params.toString()}`, {
      headers: { Accept: 'application/json' },
    });
    if (res.status === 404 || res.status === 400) return null;
    if (!res.ok) return null;
    return (await res.json()) as { booking: BookingRequest; phoneVerified: boolean };
  } catch {
    return null;
  }
}

// --- ADMIN API (Bearer token strictly held in React memory, never in localStorage) ---

export async function fetchAdminAuthStatus(): Promise<AdminAuthStatus> {
  const res = await fetch('/api/admin/auth/status', {
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  });
  return parseJsonResponse<AdminAuthStatus>(res);
}

export async function bootstrapAdminPasscode(
  passcode: string,
  adminName: string
): Promise<{ token: string; actor: string }> {
  const res = await fetch('/api/admin/auth/bootstrap', {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ passcode, adminName }),
  });
  return parseJsonResponse<{ token: string; actor: string }>(res);
}

export async function loginAdmin(passcode: string): Promise<{ token: string; actor: string }> {
  const res = await fetch('/api/admin/auth/login', {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ passcode }),
  });
  return parseJsonResponse<{ token: string; actor: string }>(res);
}

export async function fetchAdminDashboard(token: string): Promise<AdminDashboardSnapshot> {
  const res = await fetch('/api/admin/dashboard', {
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });
  return parseJsonResponse<AdminDashboardSnapshot>(res);
}

export async function updatePricingItem(
  token: string,
  itemId: string,
  payload: {
    serviceCharge: number | null;
    govtFee: number | null;
    govtFeeApplicable: boolean;
    additionalCharges: number;
    pricingType: PricingType;
    status: PricingApprovalStatus;
    notes?: string;
    historyNote?: string;
  }
): Promise<{ item: PricingMasterItem }> {
  const res = await fetch(`/api/admin/pricing/${encodeURIComponent(itemId)}`, {
    method: 'PUT',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<{ item: PricingMasterItem }>(res);
}

export async function approvePricingItem(
  token: string,
  itemId: string,
  publish: boolean,
  note?: string
): Promise<{ item: PricingMasterItem }> {
  const res = await fetch(`/api/admin/pricing/${encodeURIComponent(itemId)}/approve`, {
    method: 'POST',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ publish: Boolean(publish), note }),
  });
  return parseJsonResponse<{ item: PricingMasterItem }>(res);
}

export async function updateDeliveryRates(
  token: string,
  payload: {
    homePickupCharge: number | null;
    homeDeliveryCharge: number | null;
    pickupAndDeliveryCharge: number | null;
    status: PricingApprovalStatus;
    note?: string;
  }
): Promise<{ deliveryRates: DeliveryRatesConfig }> {
  const res = await fetch('/api/admin/delivery-rates', {
    method: 'PUT',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<{ deliveryRates: DeliveryRatesConfig }>(res);
}

export async function updateBookingAsAdmin(
  token: string,
  refId: string,
  payload: {
    status?: OrderStatus;
    statusNote?: string;
    paymentStatus?: PaymentStatus;
    amountPaid?: number;
    serviceCharge?: number | null;
    govtFee?: number | null;
    additionalCharges?: number;
    pickupDeliveryCharge?: number | null;
  }
): Promise<{ booking: BookingRequest }> {
  const res = await fetch(`/api/admin/bookings/${encodeURIComponent(refId)}`, {
    method: 'PATCH',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<{ booking: BookingRequest }>(res);
}
