import type { BookingRequest, CustomerProfile, DeliveryRatesConfig, FulfillmentMode, OrderStatus, PricingMasterItem, PublicDeliveryRates, PublicPricingItem } from '../types.ts';

const STORAGE_KEY = 'neha_enterprise_local_bookings_v1';
const CUSTOMER_ACTIVE_KEY = 'neha_enterprise_active_customer_v1';
const CUSTOMERS_LIST_KEY = 'neha_enterprise_customers_v1';
const PRICING_MASTER_KEY = 'neha_enterprise_pricing_master_v1';
const DELIVERY_RATES_KEY = 'neha_enterprise_delivery_rates_v1';
const PUBLIC_PRICING_KEY = 'neha_enterprise_public_pricing_v1';

export function generateReferenceId(): string {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `NE-${year}-${randomDigits}`;
}

/**
 * Safely migrates any older Phase-0 local bookings stored in localStorage so existing
 * customer records remain readable without crashing.
 */
function normalizeBookingRecord(raw: unknown): BookingRequest | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.refId !== 'string' || typeof r.serviceId !== 'string') return null;

  const legacyMode = r.mode === 'doorstep' ? 'doorstep' : 'centre';
  const fulfillmentMode: FulfillmentMode =
    r.fulfillmentMode === 'visit_shop' ||
    r.fulfillmentMode === 'home_pickup' ||
    r.fulfillmentMode === 'home_delivery' ||
    r.fulfillmentMode === 'home_pickup_delivery'
      ? r.fulfillmentMode
      : legacyMode === 'doorstep'
        ? 'home_pickup'
        : 'visit_shop';

  const validStatuses: OrderStatus[] = [
    'booking_received',
    'price_confirmed',
    'documents_received',
    'work_in_progress',
    'completed',
    'ready_for_handover',
    'delivered',
    'closed',
  ];
  const status: OrderStatus = validStatuses.includes(r.status as OrderStatus)
    ? (r.status as OrderStatus)
    : 'booking_received';

  const existingPricing =
    r.pricing && typeof r.pricing === 'object' ? (r.pricing as BookingRequest['pricing']) : null;

  return {
    refId: r.refId,
    serviceId: r.serviceId,
    deskId: r.deskId as BookingRequest['deskId'],
    serviceNameEn: typeof r.serviceNameEn === 'string' ? r.serviceNameEn : r.serviceId,
    serviceNameHi: typeof r.serviceNameHi === 'string' ? r.serviceNameHi : r.serviceId,
    pricingItemId: typeof r.pricingItemId === 'string' ? r.pricingItemId : r.serviceId,
    pricingItemLabelEn:
      typeof r.pricingItemLabelEn === 'string'
        ? r.pricingItemLabelEn
        : typeof r.serviceNameEn === 'string'
          ? r.serviceNameEn
          : r.serviceId,
    pricingItemLabelHi:
      typeof r.pricingItemLabelHi === 'string'
        ? r.pricingItemLabelHi
        : typeof r.serviceNameHi === 'string'
          ? r.serviceNameHi
          : r.serviceId,
    customerName: typeof r.customerName === 'string' ? r.customerName : '',
    phone: typeof r.phone === 'string' ? r.phone : '',
    location: typeof r.location === 'string' ? r.location : '',
    address: typeof r.address === 'string' ? r.address : undefined,
    pinCode: typeof r.pinCode === 'string' ? r.pinCode : undefined,
    landmark: typeof r.landmark === 'string' ? r.landmark : undefined,
    preferredDate: typeof r.preferredDate === 'string' ? r.preferredDate : undefined,
    preferredTime: typeof r.preferredTime === 'string' ? r.preferredTime : undefined,
    mode: legacyMode,
    fulfillmentMode,
    paymentMethod:
      r.paymentMethod === 'shop_cash' ||
      r.paymentMethod === 'shop_upi' ||
      r.paymentMethod === 'doorstep_cash' ||
      r.paymentMethod === 'doorstep_upi'
        ? r.paymentMethod
        : fulfillmentMode === 'visit_shop'
          ? 'shop_cash'
          : 'doorstep_cash',
    paymentStatus:
      r.paymentStatus === 'pending' ||
      r.paymentStatus === 'paid' ||
      r.paymentStatus === 'partially_paid' ||
      r.paymentStatus === 'refunded'
        ? r.paymentStatus
        : 'pending',
    amountPaid: typeof r.amountPaid === 'number' && Number.isFinite(r.amountPaid) ? r.amountPaid : 0,
    pricing: existingPricing || {
      pricingItemId: r.serviceId,
      pricingItemLabelEn: typeof r.serviceNameEn === 'string' ? r.serviceNameEn : r.serviceId,
      pricingItemLabelHi: typeof r.serviceNameHi === 'string' ? r.serviceNameHi : r.serviceId,
      pricingType: 'custom_quotation',
      priceConfirmedByAdmin: false,
      serviceCharge: null,
      govtFee: null,
      govtFeeApplicable: false,
      additionalCharges: 0,
      pickupDeliveryCharge: fulfillmentMode === 'visit_shop' ? 0 : null,
      deliveryChargeConfirmed: fulfillmentMode === 'visit_shop',
      estimatedTotal: null,
    },
    notes: typeof r.notes === 'string' ? r.notes : '',
    attachedDocs: Array.isArray(r.attachedDocs)
      ? (r.attachedDocs as BookingRequest['attachedDocs'])
      : undefined,
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : new Date().toISOString(),
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : undefined,
    status,
    statusHistory: Array.isArray(r.statusHistory)
      ? (r.statusHistory as BookingRequest['statusHistory'])
      : undefined,
    syncSource: r.syncSource === 'server' ? 'server' : 'local_offline',
  };
}

export function loadLocalBookings(): BookingRequest[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeBookingRecord)
      .filter((item): item is BookingRequest => item !== null);
  } catch {
    return [];
  }
}

export function saveLocalBooking(booking: BookingRequest): BookingRequest[] {
  const existing = loadLocalBookings();
  const filtered = existing.filter((b) => b.refId !== booking.refId);
  const updated = [booking, ...filtered].slice(0, 40);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors cleanly
  }
  return updated;
}

export function loadActiveCustomer(): CustomerProfile | null {
  try {
    const raw = localStorage.getItem(CUSTOMER_ACTIVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.phone === 'string' && typeof parsed.name === 'string') {
      return parsed as CustomerProfile;
    }
    return null;
  } catch {
    return null;
  }
}

function loadRegisteredCustomers(): CustomerProfile[] {
  try {
    const raw = localStorage.getItem(CUSTOMERS_LIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CustomerProfile[]) : [];
  } catch {
    return [];
  }
}

export function registerCustomerProfile(input: {
  name: string;
  phone: string;
  location: string;
  address?: string;
  pinCode?: string;
  landmark?: string;
}): CustomerProfile {
  const cleanPhone = input.phone.replace(/\D/g, '');
  const list = loadRegisteredCustomers();
  const existing = list.find((c) => c.phone === cleanPhone);
  const profile: CustomerProfile = {
    id: existing?.id || `CUST-${cleanPhone.slice(-4)}-${Date.now().toString().slice(-4)}`,
    name: input.name.trim(),
    phone: cleanPhone,
    location: input.location.trim(),
    address: input.address?.trim() || existing?.address,
    pinCode: input.pinCode?.replace(/\D/g, '').slice(0, 6) || existing?.pinCode,
    landmark: input.landmark?.trim() || existing?.landmark,
    createdAt: existing?.createdAt || new Date().toISOString(),
  };

  const nextList = [profile, ...list.filter((c) => c.phone !== cleanPhone)].slice(0, 15);
  try {
    localStorage.setItem(CUSTOMERS_LIST_KEY, JSON.stringify(nextList));
    localStorage.setItem(CUSTOMER_ACTIVE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors cleanly
  }
  return profile;
}

export function signInCustomerByPhone(phone: string): CustomerProfile | null {
  const cleanPhone = phone.replace(/\D/g, '');
  const list = loadRegisteredCustomers();
  const matched = list.find((c) => c.phone === cleanPhone) || null;
  if (matched) {
    try {
      localStorage.setItem(CUSTOMER_ACTIVE_KEY, JSON.stringify(matched));
    } catch {
      // Ignore storage error
    }
  }
  return matched;
}

export function signOutCustomer(): void {
  try {
    localStorage.removeItem(CUSTOMER_ACTIVE_KEY);
  } catch {
    // Ignore storage error
  }
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function isValidIndianPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return /^[6-9]\d{9}$/.test(digits);
}

export function isValidIndianPinCode(value: string): boolean {
  return /^\d{6}$/.test(value.replace(/\D/g, ''));
}

// --- PRICING MASTER & DELIVERY RATES LOCAL STORAGE PERSISTENCE ---

export function loadStoredPricingMaster(): PricingMasterItem[] | null {
  try {
    const raw = localStorage.getItem(PRICING_MASTER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    return parsed as PricingMasterItem[];
  } catch {
    return null;
  }
}

export function saveStoredPricingMaster(items: PricingMasterItem[]): void {
  try {
    localStorage.setItem(PRICING_MASTER_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadStoredDeliveryRates(): DeliveryRatesConfig | null {
  try {
    const raw = localStorage.getItem(DELIVERY_RATES_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as DeliveryRatesConfig;
  } catch {
    return null;
  }
}

export function saveStoredDeliveryRates(rates: DeliveryRatesConfig): void {
  try {
    localStorage.setItem(DELIVERY_RATES_KEY, JSON.stringify(rates));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadStoredPublicPricing(): {
  items: PublicPricingItem[];
  deliveryRates: PublicDeliveryRates;
} | null {
  try {
    const raw = localStorage.getItem(PUBLIC_PRICING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      items?: PublicPricingItem[];
      deliveryRates?: PublicDeliveryRates;
    };
    if (!parsed || !Array.isArray(parsed.items) || !parsed.deliveryRates) return null;
    return {
      items: parsed.items,
      deliveryRates: parsed.deliveryRates,
    };
  } catch {
    return null;
  }
}

export function saveStoredPublicPricing(
  items: PublicPricingItem[],
  deliveryRates: PublicDeliveryRates
): void {
  try {
    localStorage.setItem(PUBLIC_PRICING_KEY, JSON.stringify({ items, deliveryRates }));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
