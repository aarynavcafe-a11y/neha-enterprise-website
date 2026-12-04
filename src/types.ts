export type Language = 'en' | 'hi';

export type Theme = 'light' | 'dark';

export type ServiceCategory =
  | 'all'
  | 'government'
  | 'education'
  | 'pan_tax'
  | 'land_revenue'
  | 'printing_photo'
  | 'business_reg'
  | 'computer_it'
  | 'banking_utility'
  | 'media_events';

export type DeliveryMode = 'centre' | 'doorstep' | 'both';

export type FulfillmentMode =
  | 'visit_shop'
  | 'home_pickup'
  | 'home_delivery'
  | 'home_pickup_delivery';

export type PaymentMethod =
  | 'shop_cash'
  | 'shop_upi'
  | 'doorstep_cash'
  | 'doorstep_upi';

export type PaymentStatus = 'pending' | 'paid' | 'partially_paid' | 'refunded';

export type OrderStatus =
  | 'booking_received'
  | 'price_confirmed'
  | 'documents_received'
  | 'work_in_progress'
  | 'completed'
  | 'ready_for_handover'
  | 'delivered'
  | 'closed';

export type PricingType = 'fixed' | 'starting' | 'custom_quotation';

export type PricingApprovalStatus =
  | 'not_finalized'
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'published';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface CategoryMeta {
  id: Exclude<ServiceCategory, 'all'>;
  name: BilingualText;
  tagline: BilingualText;
  icon: string;
  gradientClass: string;
  accentTextClass: string;
  accentBgClass: string;
  accentBorderClass: string;
}

export interface ServiceItem {
  id: string;
  name: BilingualText;
  shortDesc: BilingualText;
  category: Exclude<ServiceCategory, 'all'>;
  icon: string;
  popular?: boolean;
  delivery: DeliveryMode;
  turnaround: BilingualText;
  documents: BilingualText[];
  keywords: string[];
}

export interface PriceHistoryEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: 'created' | 'edited' | 'submitted_for_approval' | 'approved' | 'published';
  previousServiceCharge: number | null;
  newServiceCharge: number | null;
  previousGovtFee: number | null;
  newGovtFee: number | null;
  previousAdditionalCharges: number;
  newAdditionalCharges: number;
  previousStatus: PricingApprovalStatus;
  newStatus: PricingApprovalStatus;
  note?: string;
}

export interface PricingMasterItem {
  id: string;
  serviceId: string;
  deskId: Exclude<ServiceCategory, 'all'>;
  itemName: BilingualText;
  unitLabel?: BilingualText;
  serviceCharge: number | null;
  govtFee: number | null;
  govtFeeApplicable: boolean;
  govtFeeNote?: BilingualText;
  additionalCharges: number;
  customerPrice: number | null;
  pricingType: PricingType;
  status: PricingApprovalStatus;
  notes?: string;
  updatedAt: string;
  approvedAt?: string;
  approvedBy?: string;
  priceHistory: PriceHistoryEntry[];
}

/** Public-safe projection returned to customers (draft/unapproved prices are NEVER exposed). */
export interface PublicPricingItem {
  id: string;
  serviceId: string;
  deskId: Exclude<ServiceCategory, 'all'>;
  itemName: BilingualText;
  unitLabel?: BilingualText;
  isApproved: boolean;
  serviceCharge: number | null;
  govtFee: number | null;
  govtFeeApplicable: boolean;
  govtFeeNote?: BilingualText;
  additionalCharges: number;
  customerPrice: number | null;
  pricingType: PricingType;
  status: 'approved' | 'published' | 'price_not_finalized';
}

export interface DeliveryRateHistoryEntry {
  id: string;
  timestamp: string;
  actor: string;
  homePickupCharge: number | null;
  homeDeliveryCharge: number | null;
  pickupAndDeliveryCharge: number | null;
  status: PricingApprovalStatus;
  note?: string;
}

export interface DeliveryRatesConfig {
  homePickupCharge: number | null;
  homeDeliveryCharge: number | null;
  pickupAndDeliveryCharge: number | null;
  status: PricingApprovalStatus;
  updatedAt: string;
  approvedAt?: string;
  approvedBy?: string;
  history: DeliveryRateHistoryEntry[];
}

export interface PublicDeliveryRates {
  isApproved: boolean;
  homePickupCharge: number | null;
  homeDeliveryCharge: number | null;
  pickupAndDeliveryCharge: number | null;
}

export interface AttachedDocumentMeta {
  name: string;
  sizeKb: number;
}

export interface BookingPricingSnapshot {
  pricingItemId: string;
  pricingItemLabelEn: string;
  pricingItemLabelHi: string;
  pricingType: PricingType;
  priceConfirmedByAdmin: boolean;
  serviceCharge: number | null;
  govtFee: number | null;
  govtFeeApplicable: boolean;
  govtFeeNoteEn?: string;
  govtFeeNoteHi?: string;
  additionalCharges: number;
  pickupDeliveryCharge: number | null;
  deliveryChargeConfirmed: boolean;
  estimatedTotal: number | null;
}

export interface BookingStatusLogEntry {
  status: OrderStatus;
  timestamp: string;
  updatedBy: string;
  note?: string;
}

export interface BookingRequest {
  refId: string;
  serviceId: string;
  deskId?: Exclude<ServiceCategory, 'all'>;
  serviceNameEn: string;
  serviceNameHi: string;
  pricingItemId?: string;
  pricingItemLabelEn?: string;
  pricingItemLabelHi?: string;
  customerName: string;
  phone: string;
  location: string;
  address?: string;
  pinCode?: string;
  landmark?: string;
  preferredDate?: string;
  preferredTime?: string;
  mode: 'centre' | 'doorstep';
  fulfillmentMode: FulfillmentMode;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  amountPaid: number;
  pricing: BookingPricingSnapshot;
  notes: string;
  attachedDocs?: AttachedDocumentMeta[];
  createdAt: string;
  updatedAt?: string;
  status: OrderStatus;
  statusHistory?: BookingStatusLogEntry[];
  syncSource?: 'server' | 'local_offline';
}

export interface CustomerProfile {
  id: string;
  name: string;
  phone: string;
  location: string;
  address?: string;
  pinCode?: string;
  landmark?: string;
  createdAt: string;
}

export interface AdminCustomerRecord {
  phone: string;
  name: string;
  location: string;
  address?: string;
  pinCode?: string;
  landmark?: string;
  totalBookings: number;
  totalPaid: number;
  totalEstimatedValue: number;
  lastBookingAt: string;
}

export interface AdminDashboardSnapshot {
  pricingItems: PricingMasterItem[];
  deliveryRates: DeliveryRatesConfig;
  bookings: BookingRequest[];
  customers: AdminCustomerRecord[];
  storageMode: 'local_server_json';
  cloudBackendConnected: boolean;
  paymentGatewayConnected: boolean;
}

// --- SMART NOTIFICATION & GOVERNMENT JOB ALERT SYSTEM TYPES ---

export type NotificationCategoryId =
  | 'govt_job'
  | 'bihar_govt'
  | 'central_govt'
  | 'private_job'
  | 'exam_recruitment'
  | 'online_form'
  | 'university_admission'
  | 'university_update'
  | 'board_exam'
  | 'entrance_exam'
  | 'competitive_exam'
  | 'employment_news'
  | 'scholarship'
  | 'admit_card'
  | 'exam_date'
  | 'answer_key'
  | 'result_merit'
  | 'govt_scheme'
  | 'neha_service'
  | 'service_rate_update'
  | 'offer_announcement';

export type JobAlertCategoryId =
  | 'upsc'
  | 'bpsc'
  | 'bssc'
  | 'btsc'
  | 'ssc'
  | 'railway'
  | 'banking'
  | 'bihar_police'
  | 'bihar_vidhan_sabha'
  | 'bihar_health'
  | 'bihar_panchayati_raj'
  | 'teaching_recruitment'
  | 'ctet_stet'
  | 'defence_recruitment'
  | 'india_post'
  | 'central_govt_jobs'
  | 'bihar_govt_jobs'
  | 'private_sector'
  | 'bseb_board'
  | 'university_admissions'
  | 'scholarship_applications'
  | 'iti_polytechnic_admissions'
  | 'government_schemes'
  | 'other_online_applications';

export type PortalSectionId =
  | 'latest-updates'
  | 'government-jobs'
  | 'private-jobs'
  | 'admit-cards'
  | 'results'
  | 'answer-keys'
  | 'admissions'
  | 'scholarships'
  | 'entrance-exams'
  | 'board-exams'
  | 'university-updates'
  | 'competitive-exams'
  | 'employment-news'
  | 'government-schemes';

export interface PortalSectionMeta {
  id: PortalSectionId;
  label: BilingualText;
  shortLabel: BilingualText;
  description: BilingualText;
  categories: NotificationCategoryId[];
  defaultCategory: NotificationCategoryId;
  isJobSection: boolean;
  isEducationSection: boolean;
}

export interface OfficialPortalDirectoryItem {
  id: string;
  name: string;
  shortName: string;
  group:
    | 'bihar_recruitment'
    | 'bihar_education'
    | 'bihar_universities'
    | 'central_govt'
    | 'scholarships_schemes';
  url: string;
  description: BilingualText;
  districtScope?: string;
}

export type NotificationVerificationStatus = 'pending_verification' | 'verified' | 'rejected';

export type NotificationStatus =
  | 'draft'
  | 'pending_verification'
  | 'approved'
  | 'scheduled'
  | 'published'
  | 'expired'
  | 'archived';

export type NotificationChannel = 'in_app' | 'web_push' | 'pwa_push' | 'email' | 'whatsapp';

export type PushPermissionState = 'default' | 'granted' | 'denied' | 'unsupported';

export type NotificationSourceType =
  | 'rss_feed'
  | 'authorized_api'
  | 'official_portal'
  | 'university_feed';

export interface NotificationCategoryMeta {
  id: NotificationCategoryId;
  label: BilingualText;
  group: 'jobs_exams' | 'education_schemes' | 'neha_updates';
  sortOrder: number;
  active: boolean;
}

export interface JobCategoryMeta {
  id: JobAlertCategoryId;
  label: BilingualText;
  defaultNotificationCategory: NotificationCategoryId;
}

export interface NotificationRecord {
  id: string;
  slug?: string;
  title: string;
  description: string;
  category: NotificationCategoryId;
  jobCategory?: JobAlertCategoryId;
  department?: string;
  district?: string;
  eligibility?: string;
  qualification?: string;
  ageLimit?: string;
  vacancyInfo?: string;
  applicationStartDate?: string;
  lastDate?: string;
  examDate?: string;
  importantDates?: string;
  importantInstructions?: string;
  applicationFee?: string;
  officialSourceUrl?: string;
  officialPdfUrl?: string;
  uploadedPdfName?: string;
  applicationUrl?: string;
  admitCardResultUrl?: string;
  attachmentUrl?: string;
  isLatest?: boolean;
  isImportant?: boolean;
  verificationStatus: NotificationVerificationStatus;
  status: NotificationStatus;
  createdBy: string;
  approvedBy?: string;
  publishDate?: string;
  publishedAt?: string;
  scheduledFor?: string;
  expiryDate?: string;
  sourceId?: string;
  sourceName?: string;
  dedupeKey?: string;
  priceChangeOld?: number | null;
  priceChangeNew?: number | null;
  serviceId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationSourceRecord {
  id: string;
  name: string;
  department?: string;
  sourceType: NotificationSourceType;
  url: string;
  category: NotificationCategoryId;
  jobCategory?: JobAlertCategoryId;
  enabled: boolean;
  lastFetchedAt?: string;
  lastStatus?: string;
  lastDiscoveredCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationSubscriptionRecord {
  id: string;
  subscriberKey: string;
  userId?: string;
  customerName: string;
  customerPhone?: string;
  email?: string;
  whatsappNumber?: string;
  channel: Exclude<NotificationChannel, 'in_app'>;
  pushPermission: PushPermissionState;
  fcmToken?: string;
  consentGranted: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerNotificationPreferenceRecord {
  id: string;
  subscriberKey: string;
  userId?: string;
  customerName: string;
  customerPhone?: string;
  email?: string;
  whatsappNumber?: string;
  optedIn: boolean;
  webPushEnabled: boolean;
  pwaPushEnabled: boolean;
  emailEnabled: boolean;
  whatsappEnabled: boolean;
  pushPermission: PushPermissionState;
  categories: NotificationCategoryId[];
  readNotificationIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface NotificationDeliveryLogRecord {
  id: string;
  notificationId: string;
  notificationTitle?: string;
  campaignId?: string;
  channel: NotificationChannel;
  status: 'delivered' | 'queued' | 'skipped_unconfigured' | 'failed';
  recipientCount: number;
  deliveredCount: number;
  failedCount: number;
  detail?: string;
  sentBy: string;
  createdAt: string;
}

export interface NotificationCampaignRecord {
  id: string;
  notificationId: string;
  title: string;
  category: NotificationCategoryId;
  mode: 'immediate' | 'scheduled' | 'resend' | 'auto_price_update';
  status: 'scheduled' | 'sent' | 'failed' | 'cancelled';
  scheduledFor?: string;
  targetSubscriberCount: number;
  deliveredCount: number;
  failedCount: number;
  createdBy: string;
  createdAt: string;
  sentAt?: string;
}

export interface ChannelSetupRequirement {
  configured: boolean;
  missingKeys: string[];
  note: string;
}

export interface NotificationChannelConfigStatus {
  inAppReady: boolean;
  whatsappClickToChatReady?: boolean;
  webPushReady: boolean;
  pwaPushReady: boolean;
  fcmVapidConfigured?: boolean;
  emailConfigured: boolean;
  whatsappConfigured: boolean;
  setupRequirements?: {
    email: ChannelSetupRequirement;
    push: ChannelSetupRequirement;
    whatsapp: ChannelSetupRequirement;
  };
}

export interface BusinessCredentials {
  businessName: string;
  businessLocation: string;
  udyamRegistrationNumber: string;
  cscVleId: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface AdminNotificationDashboardData {
  notifications: NotificationRecord[];
  sources: NotificationSourceRecord[];
  categories?: NotificationCategoryMeta[];
  preferences: CustomerNotificationPreferenceRecord[];
  subscriptions: NotificationSubscriptionRecord[];
  deliveryLogs: NotificationDeliveryLogRecord[];
  campaigns: NotificationCampaignRecord[];
  channelConfig: NotificationChannelConfigStatus;
  stats: {
    totalRegisteredSubscribers: number;
    pushSubscribers: number;
    totalNotificationsSent: number;
    pendingVerificationCount: number;
    publishedCount: number;
    scheduledCount: number;
    failedDeliveriesCount: number;
    categorySubscribers: Record<string, number>;
  };
}

