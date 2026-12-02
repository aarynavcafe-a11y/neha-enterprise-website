
import type {
  DeliveryRatesConfig,
  PricingMasterItem,
  PublicDeliveryRates,
  PublicPricingItem,
  PricingType,
  PricingApprovalStatus,
} from '../types';

export const INITIAL_PRICING_TIMESTAMP = '2026-01-01T00:00:00.000Z';

export const DELIVERY_UNCONFIRMED_MESSAGE =
  'Delivery charges will be confirmed by our team.';

export const FULFILLMENT_OPTIONS = [
  { id: 'shop', label: 'Visit Shop', labelHi: 'दुकान पर आएँ' },
  { id: 'pickup', label: 'Home Pickup', labelHi: 'घर से पिकअप' },
  { id: 'delivery', label: 'Home Delivery', labelHi: 'घर पर डिलीवरी' },
  { id: 'both', label: 'Pickup & Delivery', labelHi: 'पिकअप और डिलीवरी' },
];

export const PAYMENT_METHODS = [
  { id: 'cash', label: 'Cash', labelHi: 'नकद' },
  { id: 'upi', label: 'UPI', labelHi: 'यूपीआई' },
  { id: 'online', label: 'Online Payment', labelHi: 'ऑनलाइन भुगतान' },
];

export const ORDER_STATUS_FLOW = [
  'pending',
  'confirmed',
  'processing',
  'ready',
  'completed',
] as const;

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: 'Payment Pending',
  partial: 'Partially Paid',
  paid: 'Paid',
  refunded: 'Refunded',
};

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return 'Price on Request';
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function createInitialPricingMaster(): PricingMasterItem[] {
  const now = INITIAL_PRICING_TIMESTAMP;

  const services = [
    ['website-development', 'Website Design & App Development', 0],
    ['online-form', 'Online Form Filling', 100],
    ['pan-card', 'PAN Card Services', 200],
    ['gst-itr', 'GST & ITR', 1200],
    ['printing', 'Printing & Photocopy', 10],
    ['passport', 'Passport Services', 3000],
    ['computer-education', 'Computer Education', 0],
    ['certificates', 'Certificate Services', 200],
  ] as const;

  return services.map(([id, name, charge]) => ({
    id,
    serviceId: id,
    title: name,
    serviceName: name,
    description: name,
    serviceCharge: charge,
    govtFee: null,
    govtFeeApplicable: false,
    additionalCharges: 0,
    pricingType: 'fixed' as PricingType,
    status: 'draft' as PricingApprovalStatus,
    isApproved: false,
    notes: '',
    createdAt: now,
    updatedAt: now,
  })) as PricingMasterItem[];
}

export function createInitialDeliveryRates(): DeliveryRatesConfig {
  return {
    homePickupCharge: null,
    homeDeliveryCharge: null,
    pickupAndDeliveryCharge: null,
    status: 'draft' as PricingApprovalStatus,
    updatedAt: INITIAL_PRICING_TIMESTAMP,
  } as DeliveryRatesConfig;
}

export function isPublishedLiveStatus(
  status: PricingApprovalStatus
): boolean {
  return String(status).toLowerCase().replace(/[\s_-]/g, '') === 'publishedlive';
}

export function toPublicPricingItem(
  item: PricingMasterItem
): PublicPricingItem {
  return {
    ...item,
    serviceCharge: item.serviceCharge,
    govtFee: item.govtFee,
    additionalCharges: item.additionalCharges,
    isApproved: item.isApproved,
  } as PublicPricingItem;
}

export function toPublicDeliveryRates(
  rates: DeliveryRatesConfig
): PublicDeliveryRates {
  return {
    ...rates,
    homePickupCharge: rates.homePickupCharge,
    homeDeliveryCharge: rates.homeDeliveryCharge,
    pickupAndDeliveryCharge: rates.pickupAndDeliveryCharge,
    isApproved: rates.status === 'approved' || isPublishedLiveStatus(rates.status),
  } as PublicDeliveryRates;
}

export function computeCustomerPrice(
  serviceCharge: number | null,
  govtFee: number | null,
  additionalCharges: number
): number {
  return (
    (serviceCharge ?? 0) +
    (govtFee ?? 0) +
    (additionalCharges ?? 0)
  );
}

export function getDeliveryChargeForMode(
  mode: string,
  rates: DeliveryRatesConfig
): number | null {
  switch (mode) {
    case 'pickup':
      return rates.homePickupCharge;
    case 'delivery':
      return rates.homeDeliveryCharge;
    case 'both':
      return rates.pickupAndDeliveryCharge;
    case 'shop':
      return 0;
    default:
      return null;
  }
}
