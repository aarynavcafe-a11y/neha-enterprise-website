import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { Bell, BellOff, BellRing, Briefcase, Calendar, Check, CheckCheck, Cloud, ExternalLink, FileText, IndianRupee, MessageCircle, RefreshCw, Settings, ShieldCheck, Smartphone, Sparkles, X } from 'lucide-react';
import type { CustomerNotificationPreferenceRecord, CustomerProfile, Language, NotificationCategoryId, NotificationChannelConfigStatus, NotificationRecord, PushPermissionState } from '../types.ts';
import {
  ALL_NOTIFICATION_CATEGORY_IDS,
  NOTIFICATION_CATEGORIES,
  getJobCategoryLabel,
  getNotificationCategoryLabel,
} from '../data/notificationCatalog';
import {
  getBrowserPushPermission,
  isPushNotificationSupported,
  isRunningAsInstalledPWA,
  requestExplicitPushPermission,
  showBrowserNotification,
} from '../utils/pushNotifications';
import { signInWithGoogleFirebase, signOutFirebase } from '../firebase';
import { BUSINESS_INFO } from '../data/translations';
import { buildWhatsAppUrl } from '../utils/storage';
import { BrandLogo } from './BrandLogo';

type CustomerNotifTab = 'all' | 'jobs' | 'services' | 'pricing' | 'preferences';

const JOB_CATEGORIES_SET = new Set<NotificationCategoryId>([
  'govt_job',
  'bihar_govt',
  'central_govt',
  'exam_recruitment',
  'online_form',
  'university_admission',
  'scholarship',
  'admit_card',
  'exam_date',
  'answer_key',
  'result_merit',
  'govt_scheme',
]);

interface CustomerNotificationCenterModalProps {
  isOpen: boolean;
  lang: Language;
  customer: CustomerProfile | null;
  firebaseUser: User | null;
  notifications: NotificationRecord[];
  preference: CustomerNotificationPreferenceRecord;
  channelConfig: NotificationChannelConfigStatus;
  loading: boolean;
  onClose: () => void;
  onRefresh: () => Promise<void>;
  onMarkRead: (ids: string[], unread?: boolean) => Promise<void>;
  onSavePreferences: (next: {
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
  }) => Promise<{ syncedToFirestore: boolean }>;
  onOpenBookingFromAlert: (serviceId?: string) => void;
}

function isSafeExternalUrl(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const CustomerNotificationCenterModal: React.FC<CustomerNotificationCenterModalProps> = ({
  isOpen,
  lang,
  customer,
  firebaseUser,
  notifications,
  preference,
  channelConfig,
  loading,
  onClose,
  onRefresh,
  onMarkRead,
  onSavePreferences,
  onOpenBookingFromAlert,
}) => {
  const [activeTab, setActiveTab] = useState<CustomerNotifTab>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [pushLoading, setPushLoading] = useState(false);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Editable preferences state
  const [prefName, setPrefName] = useState(preference.customerName || customer?.name || '');
  const [prefPhone, setPrefPhone] = useState(preference.customerPhone || customer?.phone || '');
  const [prefEmail, setPrefEmail] = useState(preference.email || firebaseUser?.email || '');
  const [prefWhatsapp, setPrefWhatsapp] = useState(
    preference.whatsappNumber || customer?.phone || ''
  );
  const [prefOptedIn, setPrefOptedIn] = useState(preference.optedIn);
  const [prefWebPush, setPrefWebPush] = useState(preference.webPushEnabled);
  const [prefPwaPush, setPrefPwaPush] = useState(preference.pwaPushEnabled);
  const [prefEmailEnabled, setPrefEmailEnabled] = useState(preference.emailEnabled);
  const [prefWhatsappEnabled, setPrefWhatsappEnabled] = useState(preference.whatsappEnabled);
  const [prefCategories, setPrefCategories] = useState<NotificationCategoryId[]>(
    preference.categories
  );
  const [pushPerm, setPushPerm] = useState<PushPermissionState>(() => getBrowserPushPermission());

  useEffect(() => {
    if (!isOpen) return;
    setPrefName(preference.customerName || customer?.name || '');
    setPrefPhone(preference.customerPhone || customer?.phone || '');
    setPrefEmail(preference.email || firebaseUser?.email || '');
    setPrefWhatsapp(preference.whatsappNumber || customer?.phone || '');
    setPrefOptedIn(preference.optedIn);
    setPrefWebPush(preference.webPushEnabled);
    setPrefPwaPush(preference.pwaPushEnabled);
    setPrefEmailEnabled(preference.emailEnabled);
    setPrefWhatsappEnabled(preference.whatsappEnabled);
    setPrefCategories(preference.categories);
    setPushPerm(getBrowserPushPermission());
    setStatusMessage(null);
  }, [isOpen, preference, customer, firebaseUser]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const readSet = useMemo(
    () => new Set(preference.readNotificationIds || []),
    [preference.readNotificationIds]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !readSet.has(n.id)).length,
    [notifications, readSet]
  );

  const filteredNotifications = useMemo(() => {
    if (activeTab === 'jobs') {
      return notifications.filter((n) => JOB_CATEGORIES_SET.has(n.category));
    }
    if (activeTab === 'services') {
      return notifications.filter(
        (n) => n.category === 'neha_service' || n.category === 'offer_announcement'
      );
    }
    if (activeTab === 'pricing') {
      return notifications.filter((n) => n.category === 'service_rate_update');
    }
    return notifications;
  }, [notifications, activeTab]);

  if (!isOpen) return null;

  const toggleCategory = (catId: NotificationCategoryId) => {
    setPrefCategories((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  };

  const handleEnableBrowserPush = async () => {
    setPushLoading(true);
    setStatusMessage(null);
    try {
      const nextPerm = await requestExplicitPushPermission();
      setPushPerm(nextPerm);
      if (nextPerm === 'granted') {
        const isPwa = isRunningAsInstalledPWA();
        setPrefOptedIn(true);
        setPrefWebPush(true);
        setPrefPwaPush(isPwa || true);
        await onSavePreferences({
          customerName: prefName.trim() || customer?.name || 'NEHA Customer',
          customerPhone: prefPhone.trim() || undefined,
          email: prefEmail.trim() || undefined,
          whatsappNumber: prefWhatsapp.trim() || undefined,
          optedIn: true,
          webPushEnabled: true,
          pwaPushEnabled: true,
          emailEnabled: prefEmailEnabled,
          whatsappEnabled: prefWhatsappEnabled,
          pushPermission: nextPerm,
          categories:
            prefCategories.length > 0 ? prefCategories : [...ALL_NOTIFICATION_CATEGORY_IDS],
        });
        await showBrowserNotification({
          title: 'NEHA ENTERPRISE Alerts Active',
          body:
            lang === 'hi'
              ? 'सरकारी नौकरी, एडमिट कार्ड और सेवा शुल्क अपडेट के लिए पुश नोटिफिकेशन चालू हो गया है।'
              : 'Push alerts are now active for verified Government Jobs, Admit Cards & NEHA ENTERPRISE updates.',
          tag: 'neha-push-welcome',
        });
        setStatusMessage({
          type: 'success',
          text:
            lang === 'hi'
              ? 'पुश नोटिफिकेशन सफलतापूर्वक सक्षम हो गया है और टेस्ट अलर्ट भेजा गया है।'
              : 'Push notifications enabled with your consent and a confirmation notification was delivered.',
        });
      } else if (nextPerm === 'denied') {
        setStatusMessage({
          type: 'error',
          text:
            lang === 'hi'
              ? 'ब्राउज़र ने नोटिफिकेशन अनुमति ब्लॉक कर रखी है। कृपया ब्राउज़र साइट सेटिंग्स से अनुमति दें।'
              : 'Notification permission is blocked in your browser. Enable it from browser site settings to receive push alerts.',
        });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to enable push notifications.',
      });
    } finally {
      setPushLoading(false);
    }
  };

  const handleSendTestPush = async () => {
    const result = await showBrowserNotification({
      title: 'NEHA ENTERPRISE, Laukaha — Test Alert',
      body:
        lang === 'hi'
          ? 'यह टेस्ट अलर्ट पुष्टि करता है कि आपके डिवाइस पर नोटिफिकेशन सही से काम कर रहे हैं।'
          : 'This test alert confirms Website & Android PWA push notifications are working on your device.',
      tag: `neha-test-${Date.now()}`,
    });
    setStatusMessage(
      result.delivered
        ? {
            type: 'success',
            text:
              lang === 'hi'
                ? `टेस्ट पुश नोटिफिकेशन सफलतापूर्वक डिलीवर हुआ (${result.via === 'service_worker' ? 'PWA Service Worker' : 'Browser'})।`
                : `Test push notification delivered via ${result.via === 'service_worker' ? 'PWA Service Worker' : 'Web Notifications API'}.`,
          }
        : {
            type: 'error',
            text: result.reason || 'Push notification could not be displayed.',
          }
    );
  };

  const handleSavePrefsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPrefs(true);
    setStatusMessage(null);
    try {
      const { syncedToFirestore } = await onSavePreferences({
        customerName: prefName.trim() || customer?.name || 'NEHA Customer',
        customerPhone: prefPhone.trim() || undefined,
        email: prefEmail.trim() || undefined,
        whatsappNumber: prefWhatsapp.trim() || undefined,
        optedIn: prefOptedIn,
        webPushEnabled: prefOptedIn && prefWebPush,
        pwaPushEnabled: prefOptedIn && prefPwaPush,
        emailEnabled: prefOptedIn && prefEmailEnabled,
        whatsappEnabled: prefOptedIn && prefWhatsappEnabled,
        pushPermission: pushPerm,
        categories: prefCategories,
      });
      setStatusMessage({
        type: 'success',
        text: prefOptedIn
          ? syncedToFirestore
            ? lang === 'hi'
              ? 'प्राथमिकताएं सहेजी गईं और Firebase Cloud में सिंक हो गईं।'
              : 'Notification preferences saved and synced to Firebase Firestore.'
            : lang === 'hi'
              ? 'आपकी नोटिफिकेशन प्राथमिकताएं सफलतापूर्वक सहेजी गईं।'
              : 'Your notification preferences have been saved.'
          : lang === 'hi'
            ? 'आपने नोटिफिकेशन अलर्ट से सफलतापूर्वक अनसब्सक्राइब कर दिया है।'
            : 'You have unsubscribed from notifications. You can re-enable anytime.',
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save preferences.',
      });
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleGoogleCloudSync = async () => {
    setCloudLoading(true);
    setStatusMessage(null);
    try {
      if (firebaseUser) {
        await signOutFirebase();
        setStatusMessage({
          type: 'success',
          text: lang === 'hi' ? 'Google Cloud सिंक से साइन आउट हो गए।' : 'Signed out of Firebase Cloud Sync.',
        });
      } else {
        await signInWithGoogleFirebase();
        setStatusMessage({
          type: 'success',
          text:
            lang === 'hi'
              ? 'Firebase Cloud से कनेक्ट हो गया। अब आपकी प्राथमिकताएं सभी डिवाइस पर सिंक रहेंगी।'
              : 'Connected to Firebase Cloud Sync. Your alert preferences now sync with Firestore.',
        });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to complete Google sign-in.',
      });
    } finally {
      setCloudLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-notif-center-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030818]/80 p-2 backdrop-blur-md sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-cyan-500/25 bg-white shadow-2xl dark:border-cyan-400/20 dark:bg-[#08132B]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-cyan-500/15">
          <div className="flex min-w-0 items-center gap-3">
            <BrandLogo size="sm" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2
                  id="customer-notif-center-title"
                  className="truncate font-display text-base font-bold text-[#050C24] sm:text-lg dark:text-white"
                >
                  {lang === 'hi'
                    ? 'सूचना एवं सरकारी नौकरी अलर्ट केंद्र'
                    : 'Notification & Job Alert Center'}
                </h2>
                {unreadCount > 0 && (
                  <span className="font-mono-num shrink-0 rounded-md bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">
                    {unreadCount} {lang === 'hi' ? 'अपठित' : 'unread'}
                  </span>
                )}
              </div>
              <p className="truncate text-xs text-slate-500 dark:text-cyan-200/70">
                {lang === 'hi'
                  ? 'सत्यापित सरकारी भर्ती, एडमिट कार्ड, परिणाम, योजनाएं व NEHA ENTERPRISE रेट अपडेट'
                  : 'Verified Government Jobs, Admit Cards, Results, Schemes & NEHA ENTERPRISE Rate Updates'}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => void onRefresh()}
              disabled={loading}
              aria-label={lang === 'hi' ? 'रिफ्रेश करें' : 'Refresh alerts'}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:border-cyan-400 hover:text-[#1D4ED8] disabled:opacity-50 dark:border-cyan-500/20 dark:bg-[#0B1938] dark:text-cyan-300"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'hi' ? 'बंद करें' : 'Close'}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-cyan-500/10 dark:hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/80 px-4 py-2.5 dark:border-cyan-500/15 dark:bg-[#060F24]">
          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                { id: 'all', label: lang === 'hi' ? 'सभी अलर्ट' : 'All Alerts', count: notifications.length },
                {
                  id: 'jobs',
                  label: lang === 'hi' ? 'नौकरी व परीक्षा' : 'Job Alerts',
                  count: notifications.filter((n) => JOB_CATEGORIES_SET.has(n.category)).length,
                },
                {
                  id: 'services',
                  label: lang === 'hi' ? 'सेवा अपडेट' : 'Service Updates',
                  count: notifications.filter(
                    (n) => n.category === 'neha_service' || n.category === 'offer_announcement'
                  ).length,
                },
                {
                  id: 'pricing',
                  label: lang === 'hi' ? 'रेट अपडेट' : 'Price Updates',
                  count: notifications.filter((n) => n.category === 'service_rate_update').length,
                },
                {
                  id: 'preferences',
                  label: lang === 'hi' ? 'प्राथमिकताएं व पुश' : 'Preferences',
                  count: null,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#0B1E4B] text-white shadow-sm dark:bg-cyan-500/20 dark:text-cyan-200'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5'
                }`}
              >
                {tab.id === 'preferences' && <Settings className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span className="font-mono-num text-[11px] opacity-80">({tab.count})</span>
                )}
              </button>
            ))}
          </div>

          {activeTab !== 'preferences' && unreadCount > 0 && (
            <button
              type="button"
              onClick={() => void onMarkRead(notifications.map((n) => n.id))}
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#1D4ED8] hover:bg-blue-50 dark:text-cyan-300 dark:hover:bg-cyan-500/10"
            >
              <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'hi' ? 'सभी पढ़ा मानें' : 'Mark All Read'}</span>
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {statusMessage && (
            <div
              role="status"
              className={`mb-4 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                statusMessage.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          {activeTab === 'preferences' ? (
            /* PREFERENCES & PUSH SUBSCRIPTION VIEW */
            <form onSubmit={handleSavePrefsSubmit} className="space-y-5">
              {/* Explicit Push Permission Consent Banner */}
              <div className="rounded-2xl border border-slate-200 bg-[#F4F8FF] p-4 dark:border-cyan-500/20 dark:bg-[#0B1938]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-[#0891B2] dark:text-cyan-300" aria-hidden="true" />
                      <h3 className="font-display text-sm font-bold text-[#050C24] dark:text-white">
                        {lang === 'hi'
                          ? 'वेबसाइट और Android PWA पुश नोटिफिकेशन'
                          : 'Website & Android PWA Push Alerts'}
                      </h3>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {lang === 'hi'
                        ? 'हम केवल आपकी स्पष्ट अनुमति से ही पुश नोटिफिकेशन भेजते हैं। आप कभी भी अलर्ट बंद कर सकते हैं।'
                        : 'Push notifications are requested only with your explicit consent. You can unsubscribe or update categories anytime.'}
                    </p>
                    <p className="mt-1.5 text-xs font-medium text-slate-500 dark:text-cyan-200/80">
                      {lang === 'hi' ? 'ब्राउज़र स्थिति:' : 'Browser Permission:'}{' '}
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {pushPerm === 'granted'
                          ? lang === 'hi'
                            ? 'अनुमति प्राप्त (Active)'
                            : 'Granted (Active)'
                          : pushPerm === 'denied'
                            ? lang === 'hi'
                              ? 'ब्लॉक (साइट सेटिंग्स जांचें)'
                              : 'Blocked in browser settings'
                            : pushPerm === 'unsupported'
                              ? lang === 'hi'
                                ? 'इस ब्राउज़र में समर्थित नहीं'
                                : 'Not supported on this browser'
                              : lang === 'hi'
                                ? 'अनुमति नहीं ली गई'
                                : 'Not enabled yet'}
                      </span>
                    </p>
                    {!channelConfig.fcmVapidConfigured && (
                      <p className="mt-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                        {lang === 'hi'
                          ? 'बैकग्राउंड पुश अभी कॉन्फ़िगरेशन लंबित है। अभी इन-ऐप और ईमेल अलर्ट सक्रिय हैं।'
                          : 'Background push delivery is pending server VAPID setup. In-App and Email alerts are active now.'}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {isPushNotificationSupported() && pushPerm !== 'granted' && (
                      <button
                        type="button"
                        onClick={() => void handleEnableBrowserPush()}
                        disabled={pushLoading}
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#0891B2] px-3.5 text-xs font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
                      >
                        <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {pushLoading
                            ? lang === 'hi'
                              ? 'अनुमति मांगी जा रही है...'
                              : 'Requesting...'
                            : lang === 'hi'
                              ? 'पुश अलर्ट चालू करें'
                              : 'Enable Push Alerts'}
                        </span>
                      </button>
                    )}
                    {pushPerm === 'granted' && (
                      <button
                        type="button"
                        onClick={() => void handleSendTestPush()}
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-200"
                      >
                        <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lang === 'hi' ? 'टेस्ट पुश भेजें' : 'Send Test Push'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Firebase Cloud Sync for Cross-Device Preferences */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 px-4 py-3 dark:border-cyan-500/20">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#050C24] dark:text-white">
                    <Cloud className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-300" aria-hidden="true" />
                    <span>
                      {firebaseUser
                        ? `${lang === 'hi' ? 'Firebase Cloud सिंक सक्रिय' : 'Firebase Cloud Sync Active'} · ${firebaseUser.email}`
                        : lang === 'hi'
                          ? 'Firebase Cloud से प्राथमिकताएं सिंक करें (वैकल्पिक)'
                          : 'Sync Preferences to Firebase Cloud (Optional)'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleGoogleCloudSync()}
                  disabled={cloudLoading}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:border-[#1D4ED8] dark:border-cyan-500/25 dark:bg-[#0B1938] dark:text-slate-100"
                >
                  <span>
                    {cloudLoading
                      ? '...'
                      : firebaseUser
                        ? lang === 'hi'
                          ? 'डिस्कनेक्ट करें'
                          : 'Disconnect'
                        : lang === 'hi'
                          ? 'Google से सिंक करें'
                          : 'Sign in with Google'}
                  </span>
                </button>
              </div>

              {/* Master Opt-In & Contact Info */}
              <div className="space-y-3 rounded-2xl border border-slate-200 p-4 dark:border-cyan-500/20">
                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#050C24] dark:text-white">
                      {lang === 'hi'
                        ? 'NEHA ENTERPRISE अलर्ट प्राप्त करने की सहमति'
                        : 'Subscribe to NEHA ENTERPRISE Smart Alerts'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'hi'
                        ? 'असक्रिय करने पर आप सभी अलर्ट से अनसब्सक्राइब हो जाएंगे।'
                        : 'Turn off anytime to unsubscribe from all future alerts.'}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefOptedIn}
                    onChange={(e) => setPrefOptedIn(e.target.checked)}
                    className="h-5 w-5 accent-[#1D4ED8]"
                  />
                </label>

                <div className="grid grid-cols-1 gap-3 border-t border-slate-200/80 pt-3 sm:grid-cols-2 dark:border-cyan-500/15">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'hi' ? 'आपका नाम' : 'Your Name'}
                    </label>
                    <input
                      type="text"
                      value={prefName}
                      onChange={(e) => setPrefName(e.target.value)}
                      placeholder={lang === 'hi' ? 'जैसे: अमित कुमार' : 'e.g. Amit Kumar'}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'hi' ? 'मोबाइल नंबर' : 'Mobile Number'}
                    </label>
                    <input
                      type="tel"
                      value={prefPhone}
                      onChange={(e) => setPrefPhone(e.target.value)}
                      placeholder="97093XXXXX"
                      className="font-mono-num mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'hi' ? 'ईमेल (वैकल्पिक)' : 'Email (Optional)'}
                    </label>
                    <input
                      type="email"
                      value={prefEmail}
                      onChange={(e) => setPrefEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'hi' ? 'WhatsApp नंबर (वैकल्पिक)' : 'WhatsApp Number (Optional)'}
                    </label>
                    <input
                      type="tel"
                      value={prefWhatsapp}
                      onChange={(e) => setPrefWhatsapp(e.target.value)}
                      placeholder="97093XXXXX"
                      className="font-mono-num mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                    />
                  </div>
                </div>

                {/* Delivery Channels */}
                <div className="grid grid-cols-2 gap-2 border-t border-slate-200/80 pt-3 sm:grid-cols-4 dark:border-cyan-500/15">
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-2 text-xs dark:border-cyan-500/20">
                    <input
                      type="checkbox"
                      checked={prefWebPush}
                      onChange={(e) => setPrefWebPush(e.target.checked)}
                      className="accent-[#1D4ED8]"
                    />
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {lang === 'hi' ? 'वेब पुश' : 'Web Push'}{' '}
                      {!channelConfig.fcmVapidConfigured && (
                        <span className="text-[10px] text-amber-600 dark:text-amber-300">
                          ({lang === 'hi' ? 'सेटअप शेष' : 'Pending'})
                        </span>
                      )}
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-2 text-xs dark:border-cyan-500/20">
                    <input
                      type="checkbox"
                      checked={prefPwaPush}
                      onChange={(e) => setPrefPwaPush(e.target.checked)}
                      className="accent-[#1D4ED8]"
                    />
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      Android PWA{' '}
                      {!channelConfig.fcmVapidConfigured && (
                        <span className="text-[10px] text-amber-600 dark:text-amber-300">
                          ({lang === 'hi' ? 'सेटअप शेष' : 'Pending'})
                        </span>
                      )}
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-2 text-xs dark:border-cyan-500/20">
                    <input
                      type="checkbox"
                      checked={prefEmailEnabled}
                      onChange={(e) => setPrefEmailEnabled(e.target.checked)}
                      className="accent-[#1D4ED8]"
                    />
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {lang === 'hi' ? 'ईमेल' : 'Email'}{' '}
                      {channelConfig.emailConfigured ? (
                        <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                          ({lang === 'hi' ? 'सक्रिय' : 'Ready'})
                        </span>
                      ) : (
                        <span className="text-[10px] text-amber-600 dark:text-amber-300">
                          ({lang === 'hi' ? 'सेटअप शेष' : 'Pending'})
                        </span>
                      )}
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-2 text-xs dark:border-cyan-500/20">
                    <input
                      type="checkbox"
                      checked={prefWhatsappEnabled}
                      onChange={(e) => setPrefWhatsappEnabled(e.target.checked)}
                      className="accent-[#1D4ED8]"
                    />
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      WhatsApp API{' '}
                      {channelConfig.whatsappConfigured ? (
                        <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                          ({lang === 'hi' ? 'सक्रिय' : 'Ready'})
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          ({lang === 'hi' ? 'वैकल्पिक' : 'Optional'})
                        </span>
                      )}
                    </span>
                  </label>
                </div>
              </div>

              {/* Category Preferences */}
              <div className="space-y-3 rounded-2xl border border-slate-200 p-4 dark:border-cyan-500/20">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-[#050C24] dark:text-white">
                    {lang === 'hi' ? 'अपनी पसंद की अलर्ट श्रेणियां चुनें' : 'Choose Alert Categories'}
                  </h3>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setPrefCategories([...ALL_NOTIFICATION_CATEGORY_IDS])}
                      className="cursor-pointer font-semibold text-[#1D4ED8] hover:underline dark:text-cyan-300"
                    >
                      {lang === 'hi' ? 'सभी चुनें' : 'Select All'}
                    </button>
                    <span className="text-slate-300">·</span>
                    <button
                      type="button"
                      onClick={() => setPrefCategories([])}
                      className="cursor-pointer font-semibold text-slate-500 hover:underline dark:text-slate-400"
                    >
                      {lang === 'hi' ? 'सभी हटाएं' : 'Clear'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {NOTIFICATION_CATEGORIES.map((cat) => {
                    const checked = prefCategories.includes(cat.id);
                    return (
                      <label
                        key={cat.id}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-xs transition-colors ${
                          checked
                            ? 'border-[#1D4ED8]/45 bg-blue-50/70 text-[#050C24] dark:border-cyan-400/40 dark:bg-cyan-500/10 dark:text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-cyan-500/15 dark:bg-[#050C24] dark:text-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCategory(cat.id)}
                          className="h-4 w-4 shrink-0 accent-[#1D4ED8]"
                        />
                        <span className="font-medium leading-snug">{cat.label[lang]}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                {prefOptedIn && (
                  <button
                    type="button"
                    onClick={() => setPrefOptedIn(false)}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-slate-600 hover:border-red-300 hover:text-red-600 dark:border-cyan-500/20 dark:text-slate-300"
                  >
                    <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{lang === 'hi' ? 'अनसब्सक्राइब करें' : 'Unsubscribe'}</span>
                  </button>
                )}
                <button
                  type="submit"
                  disabled={savingPrefs}
                  className="ml-auto inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-5 text-xs font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {savingPrefs
                      ? lang === 'hi'
                        ? 'सहेजा जा रहा है...'
                        : 'Saving...'
                      : lang === 'hi'
                        ? 'प्राथमिकताएं सहेजें'
                        : 'Save Notification Preferences'}
                  </span>
                </button>
              </div>
            </form>
          ) : filteredNotifications.length === 0 ? (
            /* CLEAN EMPTY STATE */
            <div className="rounded-2xl border border-dashed border-slate-300 px-6 py-12 text-center dark:border-cyan-500/25">
              <Bell className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
              <h3 className="mt-3 font-display text-sm font-bold text-[#050C24] dark:text-white">
                {lang === 'hi'
                  ? 'इस श्रेणी में अभी कोई प्रकाशित सूचना नहीं है'
                  : 'No published alerts in this section yet'}
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {lang === 'hi'
                  ? 'NEHA ENTERPRISE केवल सत्यापित सरकारी नौकरी, प्रवेश पत्र, परिणाम और स्वीकृत सेवा शुल्क अपडेट प्रकाशित करता है। तुरंत अलर्ट पाने के लिए अपनी प्राथमिकताएं सेट करें।'
                  : 'NEHA ENTERPRISE only publishes admin-verified government recruitment updates, exam notices, and approved service rate changes. Configure your preferences to receive alerts immediately.'}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('preferences')}
                className="mt-4 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#0B1E4B] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] dark:bg-cyan-500/20 dark:text-cyan-200"
              >
                <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === 'hi' ? 'अलर्ट प्राथमिकताएं सेट करें' : 'Configure Alert Preferences'}</span>
              </button>
            </div>
          ) : (
            /* POPULATED ALERTS LIST */
            <div className="divide-y divide-slate-200/80 rounded-2xl border border-slate-200/90 dark:divide-cyan-500/15 dark:border-cyan-500/20">
              {filteredNotifications.map((item) => {
                const isRead = readSet.has(item.id);
                const isExpanded = expandedId === item.id;
                const isPriceAlert = item.category === 'service_rate_update';
                const jobSubLabel = getJobCategoryLabel(item.jobCategory, lang);
                const pubDateText = item.publishedAt
                  ? new Date(item.publishedAt).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })
                  : item.publishDate || '';

                return (
                  <article
                    key={item.id}
                    className={`p-4 transition-colors ${
                      !isRead
                        ? 'bg-blue-50/45 dark:bg-cyan-500/[0.06]'
                        : 'bg-white dark:bg-[#08132B]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        {/* Clean unboxed metadata row */}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-[#1D4ED8] dark:text-cyan-300">
                            {getNotificationCategoryLabel(item.category, lang)}
                          </span>
                          {jobSubLabel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{jobSubLabel}</span>
                            </>
                          )}
                          {item.department && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{item.department}</span>
                            </>
                          )}
                          {pubDateText && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-num">{pubDateText}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                            <span>{lang === 'hi' ? 'सत्यापित' : 'Verified'}</span>
                          </span>
                        </div>

                        <h3 className="mt-1 font-display text-sm font-bold text-[#050C24] sm:text-[15px] dark:text-white">
                          {!isRead && (
                            <span className="mr-1.5 text-xs font-bold text-blue-600 dark:text-cyan-300">
                              [{lang === 'hi' ? 'नया' : 'NEW'}]
                            </span>
                          )}
                          {item.title}
                        </h3>

                        {/* Old Price -> New Price summary for Automatic Price Updates */}
                        {isPriceAlert && typeof item.priceChangeNew === 'number' && (
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
                              <IndianRupee className="h-3.5 w-3.5 text-[#0891B2]" aria-hidden="true" />
                              {typeof item.priceChangeOld === 'number' ? (
                                <>
                                  <span className="font-mono-num text-slate-400 line-through">
                                    ₹{item.priceChangeOld}
                                  </span>
                                  <span aria-hidden="true">→</span>
                                  <span className="font-mono-num font-bold text-emerald-700 dark:text-emerald-300">
                                    ₹{item.priceChangeNew}
                                  </span>
                                </>
                              ) : (
                                <span className="font-mono-num font-bold text-emerald-700 dark:text-emerald-300">
                                  {lang === 'hi' ? 'नया स्वीकृत शुल्क:' : 'Approved Rate:'} ₹
                                  {item.priceChangeNew}
                                </span>
                              )}
                            </span>
                          </div>
                        )}

                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {isExpanded ? item.description : item.description.slice(0, 220)}
                          {!isExpanded && item.description.length > 220 ? '…' : ''}
                        </p>

                        {/* Quick Key Dates / Vacancy Metadata */}
                        {(item.lastDate || item.examDate || item.vacancyInfo || item.applicationFee) && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                            {item.vacancyInfo && (
                              <span>
                                <strong className="text-slate-800 dark:text-slate-100">
                                  {lang === 'hi' ? 'रिक्तियां:' : 'Vacancies:'}
                                </strong>{' '}
                                <span className="font-mono-num">{item.vacancyInfo}</span>
                              </span>
                            )}
                            {item.lastDate && (
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="h-3 w-3 text-amber-600" aria-hidden="true" />
                                <strong className="text-slate-800 dark:text-slate-100">
                                  {lang === 'hi' ? 'अंतिम तिथि:' : 'Last Date:'}
                                </strong>{' '}
                                <span className="font-mono-num font-semibold text-amber-700 dark:text-amber-300">
                                  {item.lastDate}
                                </span>
                              </span>
                            )}
                            {item.examDate && (
                              <span>
                                <strong className="text-slate-800 dark:text-slate-100">
                                  {lang === 'hi' ? 'परीक्षा तिथि:' : 'Exam Date:'}
                                </strong>{' '}
                                <span className="font-mono-num">{item.examDate}</span>
                              </span>
                            )}
                            {item.applicationFee && (
                              <span>
                                <strong className="text-slate-800 dark:text-slate-100">
                                  {lang === 'hi' ? 'शुल्क:' : 'Fee:'}
                                </strong>{' '}
                                {item.applicationFee}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Expanded Job / Application Details */}
                        {isExpanded && (
                          <div className="mt-3 space-y-2 border-t border-slate-200/80 pt-3 text-xs text-slate-700 dark:border-cyan-500/15 dark:text-slate-300">
                            {item.qualification && (
                              <p>
                                <strong className="text-[#050C24] dark:text-white">
                                  {lang === 'hi' ? 'योग्यता:' : 'Qualification:'}
                                </strong>{' '}
                                {item.qualification}
                              </p>
                            )}
                            {item.eligibility && (
                              <p>
                                <strong className="text-[#050C24] dark:text-white">
                                  {lang === 'hi' ? 'पात्रता:' : 'Eligibility:'}
                                </strong>{' '}
                                {item.eligibility}
                              </p>
                            )}
                            {item.applicationStartDate && (
                              <p>
                                <strong className="text-[#050C24] dark:text-white">
                                  {lang === 'hi' ? 'आवेदन प्रारंभ तिथि:' : 'Application Start Date:'}
                                </strong>{' '}
                                <span className="font-mono-num">{item.applicationStartDate}</span>
                              </p>
                            )}
                            {item.importantDates && (
                              <p>
                                <strong className="text-[#050C24] dark:text-white">
                                  {lang === 'hi' ? 'महत्वपूर्ण तिथियां:' : 'Important Dates:'}
                                </strong>{' '}
                                {item.importantDates}
                              </p>
                            )}
                          </div>
                        )}

                        {/* Action Row */}
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setExpandedId(isExpanded ? null : item.id);
                              if (!isRead) void onMarkRead([item.id]);
                            }}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-cyan-500/20 dark:bg-[#0B1938] dark:text-slate-200"
                          >
                            <span>
                              {isExpanded
                                ? lang === 'hi'
                                  ? 'कम देखें'
                                  : 'Show Less'
                                : lang === 'hi'
                                  ? 'पूरा विवरण'
                                  : 'View Details'}
                            </span>
                          </button>

                          {isSafeExternalUrl(item.officialSourceUrl) && (
                            <a
                              href={item.officialSourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => {
                                if (!isRead) void onMarkRead([item.id]);
                              }}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 hover:border-[#0891B2] hover:text-[#0891B2] dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-cyan-200"
                            >
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              <span>{lang === 'hi' ? 'आधिकारिक सूचना' : 'Official Notice'}</span>
                            </a>
                          )}

                          {isSafeExternalUrl(item.officialPdfUrl) && (
                            <a
                              href={item.officialPdfUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 hover:border-[#0891B2] dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-cyan-200"
                            >
                              <FileText className="h-3 w-3" aria-hidden="true" />
                              <span>PDF</span>
                            </a>
                          )}

                          {isSafeExternalUrl(item.applicationUrl) && (
                            <a
                              href={item.applicationUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0B1E4B] px-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] dark:bg-cyan-500/20 dark:text-cyan-200"
                            >
                              <Briefcase className="h-3 w-3" aria-hidden="true" />
                              <span>{lang === 'hi' ? 'आधिकारिक लिंक' : 'Official Apply'}</span>
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              if (!isRead) void onMarkRead([item.id]);
                              onClose();
                              onOpenBookingFromAlert(item.serviceId || 'online-form');
                            }}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-gradient-to-r from-[#1D4ED8] to-[#0891B2] px-2.5 text-xs font-semibold text-white hover:opacity-95"
                          >
                            <Sparkles className="h-3 w-3" aria-hidden="true" />
                            <span>
                              {lang === 'hi'
                                ? 'NEHA केंद्र से फॉर्म भरवाएं'
                                : 'Apply via NEHA Desk'}
                            </span>
                          </button>

                          <a
                            href={buildWhatsAppUrl(
                              BUSINESS_INFO.whatsappNumber,
                              lang === 'hi'
                                ? `नमस्ते NEHA ENTERPRISE, मुझे "${item.title}"${item.lastDate ? ` (अंतिम तिथि: ${item.lastDate})` : ''} के बारे में आवेदन / जानकारी चाहिए।`
                                : `Namaste NEHA ENTERPRISE, I need assistance/details for "${item.title}"${item.lastDate ? ` (Last Date: ${item.lastDate})` : ''}.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => {
                              if (!isRead) void onMarkRead([item.id]);
                            }}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-200"
                          >
                            <MessageCircle className="h-3 w-3" aria-hidden="true" />
                            <span>{lang === 'hi' ? 'WhatsApp चैट' : 'WhatsApp Chat'}</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => void onMarkRead([item.id], isRead)}
                            className="ml-auto cursor-pointer text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                          >
                            {isRead
                              ? lang === 'hi'
                                ? 'अपठित करें'
                                : 'Mark Unread'
                              : lang === 'hi'
                                ? 'पढ़ा मानें'
                                : 'Mark Read'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
