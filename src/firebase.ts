import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { collection, doc, getDocFromServer, getDocs, getFirestore, orderBy, query, setDoc, where } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { CustomerNotificationPreferenceRecord, NotificationCampaignRecord, NotificationDeliveryLogRecord, NotificationRecord, NotificationSourceRecord, NotificationSubscriptionRecord } from './types.ts';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'nehaenterpriselkh@gmail.com';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Mandatory startup connectivity check
async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function subscribeToFirebaseAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogleFirebase(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export function isFirebaseAdminUser(user: User | null): boolean {
  return Boolean(
    user && user.emailVerified && user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL
  );
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
}

function clampStr(val: string | undefined, max: number): string | undefined {
  if (val === undefined) return undefined;
  const trimmed = val.trim();
  return trimmed ? trimmed.slice(0, max) : undefined;
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      clean[k] = v;
    }
  }
  return clean;
}

/**
 * Fetch published & verified notifications directly from Firestore.
 * Matches firestore.rules allow list: status == 'published' && verificationStatus == 'verified'.
 */
export async function fetchPublishedNotificationsFromFirestore(): Promise<NotificationRecord[]> {
  const path = 'notifications';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      where('verificationStatus', '==', 'verified'),
      orderBy('updatedAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as NotificationRecord);
  } catch (error) {
    // Fallback without composite index orderBy if index isn't created yet
    try {
      const qSimple = query(
        collection(db, path),
        where('status', '==', 'published'),
        where('verificationStatus', '==', 'verified')
      );
      const snap = await getDocs(qSimple);
      return snap.docs
        .map((d) => d.data() as NotificationRecord)
        .sort((a, b) => (b.publishedAt || b.updatedAt).localeCompare(a.publishedAt || a.updatedAt));
    } catch (innerErr) {
      handleFirestoreError(innerErr ?? error, OperationType.LIST, path);
    }
  }
}

/**
 * Sync a notification record to Firestore when signed in as verified Admin.
 * Strictly conforms to firebase-blueprint.json bounds & firestore.rules hasOnly().
 */
export async function syncNotificationToFirestore(
  item: NotificationRecord
): Promise<boolean> {
  if (!isFirebaseAdminUser(auth.currentUser)) {
    return false;
  }
  const safeId = sanitizeId(item.id);
  const path = `notifications/${safeId}`;
  const payload = stripUndefined({
    id: safeId,
    title: item.title.trim().slice(0, 240),
    description: item.description.trim().slice(0, 4000),
    category: item.category,
    jobCategory: clampStr(item.jobCategory, 80),
    department: clampStr(item.department, 200),
    eligibility: clampStr(item.eligibility, 500),
    qualification: clampStr(item.qualification, 300),
    vacancyInfo: clampStr(item.vacancyInfo, 200),
    applicationStartDate: clampStr(item.applicationStartDate, 40),
    lastDate: clampStr(item.lastDate, 40),
    examDate: clampStr(item.examDate, 60),
    importantDates: clampStr(item.importantDates, 1000),
    applicationFee: clampStr(item.applicationFee, 300),
    officialSourceUrl: clampStr(item.officialSourceUrl, 500),
    officialPdfUrl: clampStr(item.officialPdfUrl, 500),
    applicationUrl: clampStr(item.applicationUrl, 500),
    attachmentUrl: clampStr(item.attachmentUrl, 500),
    verificationStatus: item.verificationStatus,
    status: item.status,
    createdBy: (item.createdBy || 'Admin').slice(0, 120),
    approvedBy: clampStr(item.approvedBy, 120),
    publishDate: clampStr(item.publishDate, 40),
    publishedAt: clampStr(item.publishedAt, 40),
    scheduledFor: clampStr(item.scheduledFor, 40),
    expiryDate: clampStr(item.expiryDate, 40),
    sourceId: clampStr(item.sourceId, 128),
    sourceName: clampStr(item.sourceName, 200),
    dedupeKey: clampStr(item.dedupeKey, 180),
    priceChangeOld: typeof item.priceChangeOld === 'number' ? item.priceChangeOld : undefined,
    priceChangeNew: typeof item.priceChangeNew === 'number' ? item.priceChangeNew : undefined,
    serviceId: clampStr(item.serviceId, 100),
    createdAt: item.createdAt.slice(0, 40),
    updatedAt: item.updatedAt.slice(0, 40),
  });

  try {
    await setDoc(doc(db, 'notifications', safeId), payload);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncSourceToFirestore(
  source: NotificationSourceRecord
): Promise<boolean> {
  if (!isFirebaseAdminUser(auth.currentUser)) return false;
  const safeId = sanitizeId(source.id);
  const path = `notification_sources/${safeId}`;
  const payload = stripUndefined({
    id: safeId,
    name: source.name.trim().slice(0, 160),
    department: clampStr(source.department, 160),
    sourceType: source.sourceType,
    url: source.url.trim().slice(0, 500),
    category: source.category,
    enabled: Boolean(source.enabled),
    lastFetchedAt: clampStr(source.lastFetchedAt, 40),
    lastStatus: clampStr(source.lastStatus, 120),
    createdAt: source.createdAt.slice(0, 40),
    updatedAt: source.updatedAt.slice(0, 40),
  });

  try {
    await setDoc(doc(db, 'notification_sources', safeId), payload);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncCampaignToFirestore(
  campaign: NotificationCampaignRecord
): Promise<boolean> {
  if (!isFirebaseAdminUser(auth.currentUser)) return false;
  const safeId = sanitizeId(campaign.id);
  const path = `notification_campaigns/${safeId}`;
  const payload = stripUndefined({
    id: safeId,
    notificationId: sanitizeId(campaign.notificationId),
    title: campaign.title.trim().slice(0, 240),
    category: campaign.category,
    mode: campaign.mode,
    status: campaign.status,
    targetSubscriberCount: Math.max(0, Math.round(campaign.targetSubscriberCount)),
    deliveredCount: Math.max(0, Math.round(campaign.deliveredCount)),
    failedCount: Math.max(0, Math.round(campaign.failedCount)),
    createdBy: (campaign.createdBy || 'Admin').slice(0, 120),
    createdAt: campaign.createdAt.slice(0, 40),
  });

  try {
    await setDoc(doc(db, 'notification_campaigns', safeId), payload);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncDeliveryLogToFirestore(
  log: NotificationDeliveryLogRecord
): Promise<boolean> {
  if (!isFirebaseAdminUser(auth.currentUser)) return false;
  const safeId = sanitizeId(log.id);
  const path = `notification_delivery_logs/${safeId}`;
  const payload = stripUndefined({
    id: safeId,
    notificationId: sanitizeId(log.notificationId),
    campaignId: clampStr(log.campaignId, 128),
    channel: log.channel,
    status: log.status,
    recipientCount: Math.max(0, Math.round(log.recipientCount)),
    deliveredCount: Math.max(0, Math.round(log.deliveredCount)),
    failedCount: Math.max(0, Math.round(log.failedCount)),
    detail: clampStr(log.detail, 500),
    sentBy: (log.sentBy || 'Admin').slice(0, 120),
    createdAt: log.createdAt.slice(0, 40),
  });

  try {
    await setDoc(doc(db, 'notification_delivery_logs', safeId), payload);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncCustomerPreferenceToFirestore(
  pref: CustomerNotificationPreferenceRecord
): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;

  const safeId = sanitizeId(user.uid);
  const path = `customer_notification_preferences/${safeId}`;
  const payload = stripUndefined({
    id: safeId,
    userId: safeId,
    customerName: clampStr(pref.customerName, 120),
    customerPhone: clampStr(pref.customerPhone, 20),
    email: clampStr(pref.email || user.email || undefined, 160),
    whatsappNumber: clampStr(pref.whatsappNumber, 20),
    optedIn: Boolean(pref.optedIn),
    webPushEnabled: Boolean(pref.webPushEnabled),
    pwaPushEnabled: Boolean(pref.pwaPushEnabled),
    emailEnabled: Boolean(pref.emailEnabled),
    whatsappEnabled: Boolean(pref.whatsappEnabled),
    categories: pref.categories.slice(0, 30),
    readNotificationIds: pref.readNotificationIds.slice(0, 200),
    createdAt: pref.createdAt.slice(0, 40),
    updatedAt: pref.updatedAt.slice(0, 40),
  });

  try {
    await setDoc(doc(db, 'customer_notification_preferences', safeId), payload);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncSubscriptionToFirestore(
  sub: NotificationSubscriptionRecord
): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;

  const safeId = sanitizeId(`${user.uid}-${sub.channel}`);
  const path = `notification_subscriptions/${safeId}`;
  const payload = stripUndefined({
    id: safeId,
    userId: sanitizeId(user.uid),
    customerName: clampStr(sub.customerName, 120),
    customerPhone: clampStr(sub.customerPhone, 20),
    channel: sub.channel,
    pushPermission: sub.pushPermission,
    fcmToken: clampStr(sub.fcmToken, 400),
    consentGranted: Boolean(sub.consentGranted),
    active: Boolean(sub.active),
    createdAt: sub.createdAt.slice(0, 40),
    updatedAt: sub.updatedAt.slice(0, 40),
  });

  try {
    await setDoc(doc(db, 'notification_subscriptions', safeId), payload);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
