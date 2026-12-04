import type { AdminNotificationDashboardData, CustomerNotificationPreferenceRecord, CustomerProfile, JobAlertCategoryId, NotificationCampaignRecord, NotificationCategoryId, NotificationCategoryMeta, NotificationChannelConfigStatus, NotificationDeliveryLogRecord, NotificationRecord, NotificationSourceRecord, NotificationSourceType, PushPermissionState } from '../types.ts';
import {
  DEFAULT_CUSTOMER_CATEGORIES,
} from '../data/notificationCatalog';
import {
  auth,
  fetchPublishedNotificationsFromFirestore,
  isFirebaseAdminUser,
  syncCampaignToFirestore,
  syncCustomerPreferenceToFirestore,
  syncDeliveryLogToFirestore,
  syncNotificationToFirestore,
  syncSourceToFirestore,
  syncSubscriptionToFirestore,
} from '../firebase';

const LOCAL_DEVICE_KEY_STORAGE = 'neha-notif-device-key';
const LOCAL_PREFS_CACHE_STORAGE = 'neha-notif-prefs-cache';
const LOCAL_READ_IDS_STORAGE = 'neha-notif-read-ids';

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function getOrCreateSubscriberKey(
  customer: CustomerProfile | null,
  firebaseUid?: string | null
): string {
  if (firebaseUid) return `uid-${firebaseUid}`;
  if (customer?.phone) return `phone-${customer.phone.replace(/\D/g, '')}`;
  try {
    const existing = localStorage.getItem(LOCAL_DEVICE_KEY_STORAGE);
    if (existing && existing.length >= 6) return existing;
    const created = `dev-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
    localStorage.setItem(LOCAL_DEVICE_KEY_STORAGE, created);
    return created;
  } catch {
    return 'dev-guest-session';
  }
}

export function loadCachedReadIds(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_READ_IDS_STORAGE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveCachedReadIds(ids: string[]): void {
  try {
    localStorage.setItem(LOCAL_READ_IDS_STORAGE, JSON.stringify(ids.slice(-200)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCachedPreferences(): CustomerNotificationPreferenceRecord | null {
  try {
    const raw = localStorage.getItem(LOCAL_PREFS_CACHE_STORAGE);
    if (!raw) return null;
    return JSON.parse(raw) as CustomerNotificationPreferenceRecord;
  } catch {
    return null;
  }
}

export function saveCachedPreferences(pref: CustomerNotificationPreferenceRecord): void {
  try {
    localStorage.setItem(LOCAL_PREFS_CACHE_STORAGE, JSON.stringify(pref));
    saveCachedReadIds(pref.readNotificationIds || []);
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchPublicNotifications(): Promise<{
  notifications: NotificationRecord[];
  channelConfig: NotificationChannelConfigStatus;
}> {
  let serverNotifications: NotificationRecord[] = [];
  let channelConfig: NotificationChannelConfigStatus = {
    inAppReady: true,
    webPushReady: false,
    pwaPushReady: false,
    fcmVapidConfigured: false,
    emailConfigured: false,
    whatsappConfigured: false,
  };

  try {
    const res = await fetch('/api/public/notifications', {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = (await res.json()) as {
        notifications: NotificationRecord[];
        channelConfig: NotificationChannelConfigStatus;
      };
      serverNotifications = Array.isArray(data.notifications) ? data.notifications : [];
      if (data.channelConfig) channelConfig = data.channelConfig;
    }
  } catch {
    // Fallback to Firestore if server temporarily unreachable
  }

  // Merge published+verified Firestore alerts if present
  try {
    const firestoreItems = await fetchPublishedNotificationsFromFirestore();
    if (firestoreItems.length > 0) {
      const map = new Map<string, NotificationRecord>();
      for (const item of serverNotifications) map.set(item.id, item);
      for (const item of firestoreItems) {
        if (!map.has(item.id)) map.set(item.id, item);
      }
      serverNotifications = Array.from(map.values()).sort((a, b) =>
        (b.publishedAt || b.updatedAt).localeCompare(a.publishedAt || a.updatedAt)
      );
    }
  } catch {
    // Firestore may have 0 docs or offline; keep server results
  }

  return { notifications: serverNotifications, channelConfig };
}

export async function fetchCustomerPreferences(subscriberKey: string): Promise<{
  preference: CustomerNotificationPreferenceRecord | null;
  channelConfig: NotificationChannelConfigStatus;
}> {
  const res = await fetch(
    `/api/public/notifications/preferences?subscriberKey=${encodeURIComponent(subscriberKey)}`,
    {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    }
  );
  const data = await parseJson<{
    preference: CustomerNotificationPreferenceRecord | null;
    channelConfig: NotificationChannelConfigStatus;
  }>(res);
  if (data.preference) {
    saveCachedPreferences(data.preference);
  }
  return data;
}

export interface SaveCustomerPreferencesPayload {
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
}

export async function saveCustomerPreferences(
  payload: SaveCustomerPreferencesPayload
): Promise<{ preference: CustomerNotificationPreferenceRecord; syncedToFirestore: boolean }> {
  const res = await fetch('/api/public/notifications/preferences', {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ preference: CustomerNotificationPreferenceRecord }>(res);
  saveCachedPreferences(data.preference);

  let syncedToFirestore = false;
  if (auth.currentUser && auth.currentUser.emailVerified) {
    try {
      syncedToFirestore = await syncCustomerPreferenceToFirestore(data.preference);
      if (data.preference.webPushEnabled || data.preference.pwaPushEnabled) {
        await syncSubscriptionToFirestore({
          id: `${auth.currentUser.uid}-pwa_push`,
          subscriberKey: data.preference.subscriberKey,
          userId: auth.currentUser.uid,
          customerName: data.preference.customerName,
          customerPhone: data.preference.customerPhone,
          channel: data.preference.pwaPushEnabled ? 'pwa_push' : 'web_push',
          pushPermission: data.preference.pushPermission,
          consentGranted: data.preference.optedIn,
          active: data.preference.optedIn && data.preference.pushPermission === 'granted',
          createdAt: data.preference.createdAt,
          updatedAt: data.preference.updatedAt,
        });
      }
    } catch {
      // Keep server save even if Firestore sync fails
    }
  }

  return { preference: data.preference, syncedToFirestore };
}

export async function markNotificationsRead(
  subscriberKey: string,
  notificationIds: string[],
  unread = false
): Promise<CustomerNotificationPreferenceRecord | null> {
  const cachedIds = new Set(loadCachedReadIds());
  for (const id of notificationIds) {
    if (unread) cachedIds.delete(id);
    else cachedIds.add(id);
  }
  saveCachedReadIds(Array.from(cachedIds));

  try {
    const res = await fetch('/api/public/notifications/read', {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ subscriberKey, notificationIds, unread }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { preference: CustomerNotificationPreferenceRecord };
    saveCachedPreferences(data.preference);
    if (auth.currentUser && auth.currentUser.emailVerified) {
      void syncCustomerPreferenceToFirestore(data.preference).catch(() => {});
    }
    return data.preference;
  } catch {
    return null;
  }
}

export function buildDefaultPreference(
  subscriberKey: string,
  customer: CustomerProfile | null,
  pushPermission: PushPermissionState
): CustomerNotificationPreferenceRecord {
  const nowIso = new Date().toISOString();
  return {
    id: `local-${subscriberKey}`,
    subscriberKey,
    customerName: customer?.name || 'NEHA Customer',
    customerPhone: customer?.phone,
    optedIn: false,
    webPushEnabled: false,
    pwaPushEnabled: false,
    emailEnabled: false,
    whatsappEnabled: false,
    pushPermission,
    categories: [...DEFAULT_CUSTOMER_CATEGORIES],
    readNotificationIds: loadCachedReadIds(),
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

// --- ADMIN NOTIFICATION API ---

export async function fetchAdminNotificationDashboard(
  token: string
): Promise<AdminNotificationDashboardData> {
  const res = await fetch('/api/admin/notifications/dashboard', {
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });
  return parseJson<AdminNotificationDashboardData>(res);
}

export interface UpsertNotificationPayload {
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
  verificationStatus?: 'pending_verification' | 'verified';
  publishDate?: string;
  scheduledFor?: string;
  expiryDate?: string;
  sourceName?: string;
  action?: 'draft' | 'approve' | 'publish' | 'schedule';
}

export async function createAdminNotification(
  token: string,
  payload: UpsertNotificationPayload
): Promise<{
  notification: NotificationRecord;
  campaign?: NotificationCampaignRecord;
  logs?: NotificationDeliveryLogRecord[];
}> {
  const res = await fetch('/api/admin/notifications', {
    method: 'POST',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{
    notification: NotificationRecord;
    campaign?: NotificationCampaignRecord;
    logs?: NotificationDeliveryLogRecord[];
  }>(res);

  if (isFirebaseAdminUser(auth.currentUser)) {
    void syncNotificationToFirestore(data.notification).catch(() => {});
    if (data.campaign) void syncCampaignToFirestore(data.campaign).catch(() => {});
    if (data.logs) {
      for (const log of data.logs) void syncDeliveryLogToFirestore(log).catch(() => {});
    }
  }
  return data;
}

export async function updateAdminNotification(
  token: string,
  id: string,
  payload: Partial<UpsertNotificationPayload>
): Promise<{ notification: NotificationRecord }> {
  const res = await fetch(`/api/admin/notifications/${encodeURIComponent(id)}`, {
    method: 'PUT',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ notification: NotificationRecord }>(res);
  if (isFirebaseAdminUser(auth.currentUser)) {
    void syncNotificationToFirestore(data.notification).catch(() => {});
  }
  return data;
}

export async function runAdminNotificationAction(
  token: string,
  id: string,
  action:
    | 'verify'
    | 'approve'
    | 'publish'
    | 'unpublish'
    | 'schedule'
    | 'expire'
    | 'archive'
    | 'reject'
    | 'resend',
  extra?: { scheduledFor?: string }
): Promise<{
  notification: NotificationRecord;
  campaign?: NotificationCampaignRecord;
  logs?: NotificationDeliveryLogRecord[];
}> {
  const res = await fetch(`/api/admin/notifications/${encodeURIComponent(id)}/action`, {
    method: 'POST',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ action, ...extra }),
  });
  const data = await parseJson<{
    notification: NotificationRecord;
    campaign?: NotificationCampaignRecord;
    logs?: NotificationDeliveryLogRecord[];
  }>(res);

  if (isFirebaseAdminUser(auth.currentUser)) {
    void syncNotificationToFirestore(data.notification).catch(() => {});
    if (data.campaign) void syncCampaignToFirestore(data.campaign).catch(() => {});
    if (data.logs) {
      for (const log of data.logs) void syncDeliveryLogToFirestore(log).catch(() => {});
    }
  }
  return data;
}

export async function deleteAdminNotification(
  token: string,
  id: string
): Promise<{ deletedId: string }> {
  const res = await fetch(`/api/admin/notifications/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });
  return parseJson<{ deletedId: string }>(res);
}

export async function createAdminNotificationSource(
  token: string,
  payload: {
    name: string;
    department?: string;
    sourceType: NotificationSourceType;
    url: string;
    category: NotificationCategoryId;
    jobCategory?: JobAlertCategoryId;
  }
): Promise<{ source: NotificationSourceRecord }> {
  const res = await fetch('/api/admin/notifications/sources', {
    method: 'POST',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ source: NotificationSourceRecord }>(res);
  if (isFirebaseAdminUser(auth.currentUser)) {
    void syncSourceToFirestore(data.source).catch(() => {});
  }
  return data;
}

export async function toggleAdminNotificationSource(
  token: string,
  sourceId: string,
  enabled: boolean
): Promise<{ source: NotificationSourceRecord }> {
  const res = await fetch(`/api/admin/notifications/sources/${encodeURIComponent(sourceId)}`, {
    method: 'PATCH',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ enabled }),
  });
  const data = await parseJson<{ source: NotificationSourceRecord }>(res);
  if (isFirebaseAdminUser(auth.currentUser)) {
    void syncSourceToFirestore(data.source).catch(() => {});
  }
  return data;
}

export async function fetchAdminNotificationSource(
  token: string,
  sourceId: string
): Promise<{
  source: NotificationSourceRecord;
  discovered: NotificationRecord[];
  skippedDuplicates: number;
  message: string;
}> {
  const res = await fetch(
    `/api/admin/notifications/sources/${encodeURIComponent(sourceId)}/fetch`,
    {
      method: 'POST',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    }
  );
  const data = await parseJson<{
    source: NotificationSourceRecord;
    discovered: NotificationRecord[];
    skippedDuplicates: number;
    message: string;
  }>(res);
  if (isFirebaseAdminUser(auth.currentUser)) {
    void syncSourceToFirestore(data.source).catch(() => {});
    for (const item of data.discovered) {
      void syncNotificationToFirestore(item).catch(() => {});
    }
  }
  return data;
}

export async function testAdminSmtpEmail(
  token: string,
  payload: { mode: 'verify' | 'send'; toEmail?: string }
): Promise<{ ok: boolean; message: string }> {
  const res = await fetch('/api/admin/notifications/test-email', {
    method: 'POST',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  return parseJson<{ ok: boolean; message: string }>(res);
}

export async function uploadAdminNotificationPdf(
  token: string,
  fileName: string,
  base64Data: string
): Promise<{ url: string; fileName: string; sizeBytes: number }> {
  const res = await fetch('/api/admin/notifications/upload-pdf', {
    method: 'POST',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ fileName, base64Data }),
  });
  return parseJson<{ url: string; fileName: string; sizeBytes: number }>(res);
}

export async function deleteAdminNotificationSource(
  token: string,
  sourceId: string
): Promise<{ deletedSourceId: string }> {
  const res = await fetch(`/api/admin/notifications/sources/${encodeURIComponent(sourceId)}`, {
    method: 'DELETE',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });
  return parseJson<{ deletedSourceId: string }>(res);
}

export async function toggleAdminNotificationCategory(
  token: string,
  categoryId: NotificationCategoryId,
  active: boolean
): Promise<{ categories: NotificationCategoryMeta[] }> {
  const res = await fetch(`/api/admin/notifications/categories/${encodeURIComponent(categoryId)}`, {
    method: 'PATCH',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ active }),
  });
  return parseJson<{ categories: NotificationCategoryMeta[] }>(res);
}

export async function fetchPublicNotificationBySlug(
  slugOrId: string
): Promise<NotificationRecord | null> {
  try {
    const res = await fetch(
      `/api/public/notifications/item/${encodeURIComponent(slugOrId)}`,
      { cache: 'no-store', headers: { Accept: 'application/json' } }
    );
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return null;
    const data = (await res.json()) as { notification?: NotificationRecord };
    return data.notification || null;
  } catch {
    return null;
  }
}
