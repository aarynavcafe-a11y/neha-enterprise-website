import type { BookingRequest, OrderStatus } from '../types.ts';
import { loadLocalBookings, saveLocalBooking } from '../utils/storage';

/**
 * Backend capability flags & integration contracts for NEHA ENTERPRISE PWA.
 *
 * Phase 1 uses a local Express server API (/api/*) with server-enforced Admin
 * authentication and local JSON file persistence for pricing master, approvals,
 * and bookings. External cloud database (Firebase Firestore / Cloud SQL) and
 * online payment gateways (Razorpay/UPI Gateway) remain honestly marked as not
 * connected until provisioned in Phase 2.
 */
export const BACKEND_CAPABILITIES = {
  localServerApiEnabled: true,
  firebaseConnected: false,
  cloudDatabaseConnected: false,
  pushNotificationsEnabled: false,
  onlinePaymentsEnabled: false,
} as const;

export type ApplicationStage = OrderStatus;

export interface PaymentGatewayAdapter {
  readonly provider: 'none' | 'razorpay' | 'phonepe' | 'cashfree';
  readonly enabled: boolean;
  readonly supportedOfflineMethods: readonly string[];
}

export const paymentGatewayAdapter: PaymentGatewayAdapter = {
  provider: 'none',
  enabled: BACKEND_CAPABILITIES.onlinePaymentsEnabled,
  supportedOfflineMethods: ['shop_cash', 'shop_upi', 'doorstep_cash', 'doorstep_upi'] as const,
};

export interface BookingRepository {
  readonly mode: 'local_device' | 'local_server_json' | 'firebase_firestore';
  listBookings: () => Promise<BookingRequest[]>;
  createBooking: (booking: BookingRequest) => Promise<BookingRequest[]>;
}

export interface PushNotificationAdapter {
  readonly supported: boolean;
  readonly backendReady: boolean;
  requestPermission: () => Promise<NotificationPermission | 'unsupported'>;
}

export const localBookingRepository: BookingRepository = {
  mode: 'local_device',
  async listBookings() {
    return loadLocalBookings();
  },
  async createBooking(booking: BookingRequest) {
    return saveLocalBooking(booking);
  },
};

export const pushNotificationAdapter: PushNotificationAdapter = {
  get supported() {
    return typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator;
  },
  backendReady: BACKEND_CAPABILITIES.pushNotificationsEnabled,
  async requestPermission() {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.requestPermission();
  },
};
