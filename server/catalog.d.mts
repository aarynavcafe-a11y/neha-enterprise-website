import type {
  BilingualText,
  CategoryMeta,
  DeliveryRatesConfig,
  FulfillmentMode,
  JobAlertCategoryId,
  JobCategoryMeta,
  NotificationCategoryId,
  NotificationCategoryMeta,
  NotificationSourceRecord,
  NotificationStatus,
  NotificationVerificationStatus,
  OfficialPortalDirectoryItem,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PortalSectionMeta,
  PricingApprovalStatus,
  PricingMasterItem,
  PricingType,
  PublicDeliveryRates,
  PublicPricingItem,
  ServiceItem,
} from './types.d.ts';

export declare const CATEGORY_META: CategoryMeta[];
export declare const SERVICES: ServiceItem[];
export declare const POPULAR_SERVICES: ServiceItem[];

export declare const INITIAL_PRICING_TIMESTAMP: string;
export declare const ORDER_STATUS_FLOW: {
  id: OrderStatus;
  label: BilingualText;
  shortDesc: BilingualText;
}[];
export declare const FULFILLMENT_OPTIONS: {
  id: FulfillmentMode;
  label: BilingualText;
  desc: BilingualText;
  requiresAddress: boolean;
}[];
export declare const PAYMENT_METHODS: {
  id: PaymentMethod;
  label: BilingualText;
  channel: 'shop' | 'doorstep';
  instrument: 'cash' | 'upi';
}[];
export declare const PAYMENT_STATUS_LABELS: Record<PaymentStatus, BilingualText>;
export declare const PRICING_TYPE_LABELS: Record<PricingType, BilingualText>;
export declare const PRICING_STATUS_LABELS: Record<PricingApprovalStatus, BilingualText>;
export declare const DELIVERY_UNCONFIRMED_MESSAGE: BilingualText;

export declare function computeCustomerPrice(
  serviceCharge: number | null,
  govtFee: number | null,
  additionalCharges: number
): number | null;

export declare function isLiveApprovedStatus(status: PricingApprovalStatus): boolean;
export declare function isPublishedLiveStatus(status: PricingApprovalStatus): boolean;
export declare function createInitialDeliveryRates(): DeliveryRatesConfig;
export declare function createInitialPricingMaster(): PricingMasterItem[];
export declare function toPublicPricingItem(item: PricingMasterItem): PublicPricingItem;
export declare function toPublicDeliveryRates(config: DeliveryRatesConfig): PublicDeliveryRates;
export declare function getDeliveryChargeForMode(
  mode: FulfillmentMode,
  rates: PublicDeliveryRates
): { charge: number | null; confirmed: boolean };
export declare function formatINR(amount: number): string;

export declare const NOTIFICATION_CATEGORIES: NotificationCategoryMeta[];
export declare const JOB_ALERT_CATEGORIES: JobCategoryMeta[];
export declare const PORTAL_SECTIONS: PortalSectionMeta[];
export declare const BIHAR_DISTRICTS: string[];
export declare const QUALIFICATION_OPTIONS: string[];
export declare const OFFICIAL_PORTAL_DIRECTORY: OfficialPortalDirectoryItem[];
export declare const ALL_NOTIFICATION_CATEGORY_IDS: NotificationCategoryId[];
export declare const DEFAULT_CUSTOMER_CATEGORIES: NotificationCategoryId[];
export declare const NOTIFICATION_STATUS_LABELS: Record<NotificationStatus, BilingualText>;
export declare const VERIFICATION_STATUS_LABELS: Record<
  NotificationVerificationStatus,
  BilingualText
>;
export declare function getNotificationCategoryLabel(
  id: NotificationCategoryId,
  lang: 'en' | 'hi'
): string;
export declare function getJobCategoryLabel(
  id: JobAlertCategoryId | undefined,
  lang: 'en' | 'hi'
): string;
export declare const INITIAL_SOURCE_TIMESTAMP: string;
export declare function createInitialNotificationSources(): NotificationSourceRecord[];
