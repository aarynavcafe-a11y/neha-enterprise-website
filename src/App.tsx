/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import type {
  BookingRequest,
  BusinessCredentials,
  CustomerNotificationPreferenceRecord,
  CustomerProfile,
  Language,
  NotificationCategoryId,
  NotificationChannelConfigStatus,
  NotificationRecord,
  PublicDeliveryRates,
  PublicPricingItem,
  PushPermissionState,
  ServiceCategory,
  ServiceItem,
  Theme,
} from './types.ts';
import {
  loadActiveCustomer,
  loadLocalBookings,
  saveLocalBooking,
  signOutCustomer,
} from './utils/storage';
import { fetchPublicPricing, getFallbackPublicPricing } from './services/apiClient';
import {
  fetchPublicBusinessCredentials,
  loadCachedBusinessCredentials,
} from './services/credentialsApi';
import {
  buildDefaultPreference,
  fetchCustomerPreferences,
  fetchPublicNotifications,
  getOrCreateSubscriberKey,
  loadCachedPreferences,
  loadCachedReadIds,
  markNotificationsRead,
  saveCustomerPreferences,
} from './services/notificationApi';
import { getBrowserPushPermission } from './utils/pushNotifications';
import { subscribeToFirebaseAuth } from './firebase';
import { SERVICES } from './data/services';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ServiceDiscoverySection } from './components/ServiceDiscoverySection';
import { SmartWorkflowSection } from './components/SmartWorkflowSection';
import { ComputerRepairSection } from './components/ComputerRepairSection';
import { PhotoPrintingSection } from './components/PhotoPrintingSection';
import { PWAAppShowcaseSection } from './components/PWAAppShowcaseSection';
import { TrustTimelineSection } from './components/TrustTimelineSection';
import { ProprietorSection } from './components/ProprietorSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { BookingModal } from './components/BookingModal';
import { TrackModal } from './components/TrackModal';
import { LoginModal } from './components/LoginModal';
import { ServiceDetailModal } from './components/ServiceDetailModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { ReceiptModal } from './components/ReceiptModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { MobileBottomNav } from './components/MobileBottomNav';
import { PWASplashScreen } from './components/PWASplashScreen';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { CustomerNotificationCenterModal } from './components/CustomerNotificationCenterModal';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('neha-lang');
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return localStorage.getItem('neha-theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
  const [bookings, setBookings] = useState<BookingRequest[]>(() => loadLocalBookings());
  const [customer, setCustomer] = useState<CustomerProfile | null>(() => loadActiveCustomer());

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingServiceId, setBookingServiceId] = useState<string | undefined>(undefined);
  const [bookingMode, setBookingMode] = useState<'centre' | 'doorstep'>('centre');

  const [trackModalOpen, setTrackModalOpen] = useState(false);
  const [trackInitialQuery, setTrackInitialQuery] = useState('');

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [notifModalOpen, setNotifModalOpen] = useState(false);
  const [detailService, setDetailService] = useState<ServiceItem | null>(null);
  const [receiptBooking, setReceiptBooking] = useState<BookingRequest | null>(null);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const subscriberKey = useMemo(
    () => getOrCreateSubscriberKey(customer, firebaseUser?.uid),
    [customer, firebaseUser?.uid]
  );

  const [publicNotifications, setPublicNotifications] = useState<NotificationRecord[]>([]);
  const [notificationChannelConfig, setNotificationChannelConfig] =
    useState<NotificationChannelConfigStatus>({
      inAppReady: true,
      webPushReady: false,
      pwaPushReady: false,
      fcmVapidConfigured: false,
      emailConfigured: false,
      whatsappConfigured: false,
    });
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationPref, setNotificationPref] = useState<CustomerNotificationPreferenceRecord>(
    () => {
      const cached = loadCachedPreferences();
      const base = buildDefaultPreference(
        getOrCreateSubscriberKey(loadActiveCustomer(), null),
        loadActiveCustomer(),
        getBrowserPushPermission()
      );
      if (cached) {
        return {
          ...base,
          ...cached,
          readNotificationIds: Array.from(
            new Set([...(cached.readNotificationIds || []), ...loadCachedReadIds()])
          ),
        };
      }
      return {
        ...base,
        readNotificationIds: loadCachedReadIds(),
      };
    }
  );

  const initialFallbackPricing = getFallbackPublicPricing();
  const [publicPricing, setPublicPricing] = useState<PublicPricingItem[]>(
    initialFallbackPricing.items
  );
  const [publicDeliveryRates, setPublicDeliveryRates] = useState<PublicDeliveryRates>(
    initialFallbackPricing.deliveryRates
  );
  const [businessCredentials, setBusinessCredentials] = useState<BusinessCredentials>(() =>
    loadCachedBusinessCredentials()
  );

  const refreshPublicPricing = useCallback(async () => {
    try {
      const data = await fetchPublicPricing();
      setPublicPricing(data.items);
      setPublicDeliveryRates(data.deliveryRates);
    } catch {
      // Offline or unreachable — keep current approved-only public state (never draft rates)
    }
  }, []);

  const handlePricingChanged = useCallback(
    (nextItems?: PublicPricingItem[], nextDeliveryRates?: PublicDeliveryRates) => {
      if (nextItems) setPublicPricing(nextItems);
      if (nextDeliveryRates) setPublicDeliveryRates(nextDeliveryRates);
      if (!nextItems && !nextDeliveryRates) {
        void refreshPublicPricing();
      }
    },
    [refreshPublicPricing]
  );

  useEffect(() => {
    void refreshPublicPricing();
  }, [refreshPublicPricing]);

  useEffect(() => {
    let active = true;
    void fetchPublicBusinessCredentials().then((creds) => {
      if (active) setBusinessCredentials(creds);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToFirebaseAuth((user) => {
      setFirebaseUser(user);
    });
    return () => unsubscribe();
  }, []);

  const refreshNotifications = useCallback(async () => {
    setNotificationsLoading(true);
    try {
      const [pubData, prefData] = await Promise.all([
        fetchPublicNotifications(),
        fetchCustomerPreferences(subscriberKey).catch(() => null),
      ]);
      setPublicNotifications(pubData.notifications);
      setNotificationChannelConfig(pubData.channelConfig);
      if (prefData?.preference) {
        setNotificationPref((prev) => ({
          ...prefData.preference!,
          readNotificationIds: Array.from(
            new Set([
              ...(prefData.preference?.readNotificationIds || []),
              ...loadCachedReadIds(),
              ...(prev.subscriberKey === subscriberKey ? prev.readNotificationIds : []),
            ])
          ),
        }));
      } else {
        const defaultPref = buildDefaultPreference(
          subscriberKey,
          customer,
          getBrowserPushPermission()
        );
        setNotificationPref({
          ...defaultPref,
          readNotificationIds: loadCachedReadIds(),
        });
      }
    } finally {
      setNotificationsLoading(false);
    }
  }, [customer, subscriberKey]);

  useEffect(() => {
    void refreshNotifications();
  }, [refreshNotifications]);

  const unreadNotificationCount = useMemo(() => {
    const readSet = new Set(notificationPref.readNotificationIds || []);
    return publicNotifications.filter((item) => !readSet.has(item.id)).length;
  }, [publicNotifications, notificationPref.readNotificationIds]);

  const handleMarkNotificationsRead = useCallback(
    async (ids: string[], unread = false) => {
      if (ids.length === 0) return;
      setNotificationPref((prev) => {
        const nextSet = new Set(prev.readNotificationIds || []);
        for (const id of ids) {
          if (unread) nextSet.delete(id);
          else nextSet.add(id);
        }
        return { ...prev, readNotificationIds: Array.from(nextSet) };
      });
      const updated = await markNotificationsRead(subscriberKey, ids, unread);
      if (updated) {
        setNotificationPref(updated);
      }
    },
    [subscriberKey]
  );

  const handleSaveNotificationPreferences = useCallback(
    async (next: {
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
    }) => {
      const result = await saveCustomerPreferences({
        subscriberKey,
        userId: firebaseUser?.uid,
        ...next,
      });
      setNotificationPref(result.preference);
      return { syncedToFirestore: result.syncedToFirestore };
    },
    [subscriberKey, firebaseUser?.uid]
  );

  const handleOpenBookingFromAlert = useCallback((serviceId?: string) => {
    setNotifModalOpen(false);
    const matched = serviceId ? SERVICES.find((s) => s.id === serviceId) : undefined;
    setDetailService(null);
    setLoginModalOpen(false);
    setBookingServiceId(matched?.id || serviceId || 'online-form');
    setBookingMode(matched?.delivery === 'doorstep' ? 'doorstep' : 'centre');
    setBookingModalOpen(true);
  }, []);

  const anyModalOpen =
    bookingModalOpen ||
    trackModalOpen ||
    loginModalOpen ||
    adminModalOpen ||
    notifModalOpen ||
    detailService !== null ||
    receiptBooking !== null;

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('neha-theme', theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  // Sync document language attribute
  useEffect(() => {
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
    try {
      localStorage.setItem('neha-lang', lang);
    } catch {
      // Ignore storage error
    }
  }, [lang]);

  // Lock background page scroll while any modal dialog is active
  useEffect(() => {
    if (!anyModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [anyModalOpen]);

  const handleOpenBooking = (service?: ServiceItem, mode: 'centre' | 'doorstep' = 'centre') => {
    setDetailService(null);
    setLoginModalOpen(false);
    setBookingServiceId(service?.id);
    setBookingMode(mode);
    setBookingModalOpen(true);
  };

  const handleSaveBooking = (booking: BookingRequest) => {
    const updated = saveLocalBooking(booking);
    setBookings(updated);
  };

  const handleOpenTrack = (initialQuery = '') => {
    setBookingModalOpen(false);
    setLoginModalOpen(false);
    setTrackInitialQuery(initialQuery);
    setTrackModalOpen(true);
  };

  const handleSignOut = () => {
    signOutCustomer();
    setCustomer(null);
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleFooterCategorySelect = (category: ServiceCategory) => {
    setActiveCategory(category);
    scrollToSection('all-services');
  };

  const handleOpenAdmin = () => {
    setBookingModalOpen(false);
    setTrackModalOpen(false);
    setLoginModalOpen(false);
    setNotifModalOpen(false);
    setDetailService(null);
    setAdminModalOpen(true);
  };

  const handleBottomGoHome = () => {
    setBookingModalOpen(false);
    setTrackModalOpen(false);
    setLoginModalOpen(false);
    setAdminModalOpen(false);
    setNotifModalOpen(false);
    setReceiptBooking(null);
    setDetailService(null);
    const el = document.getElementById('home');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBottomGoServices = () => {
    setBookingModalOpen(false);
    setTrackModalOpen(false);
    setLoginModalOpen(false);
    setAdminModalOpen(false);
    setNotifModalOpen(false);
    setReceiptBooking(null);
    setDetailService(null);
    scrollToSection('all-services');
  };

  return (
    <div className="min-h-screen bg-[#F4F8FF] pb-20 text-slate-900 transition-colors duration-150 lg:pb-0 dark:bg-[#040A1A] dark:text-slate-100">
      <PWASplashScreen />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#0B1E4B] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        {lang === 'hi' ? 'मुख्य सामग्री पर जाएं' : 'Skip to main content'}
      </a>

      <Header
        lang={lang}
        theme={theme}
        customer={customer}
        unreadNotificationCount={unreadNotificationCount}
        onToggleLanguage={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        onOpenNotifications={() => {
          setBookingModalOpen(false);
          setTrackModalOpen(false);
          setLoginModalOpen(false);
          setDetailService(null);
          setNotifModalOpen(true);
          void refreshNotifications();
        }}
        onOpenBooking={() => handleOpenBooking()}
        onOpenTrack={() => handleOpenTrack()}
        onOpenLogin={() => setLoginModalOpen(true)}
        onOpenAdmin={handleOpenAdmin}
      />

      <main id="main-content">
        <HeroSection
          lang={lang}
          onOpenBooking={() => handleOpenBooking()}
          onOpenTrack={() => handleOpenTrack()}
          onExploreServices={() => scrollToSection('all-services')}
        />

        <ServiceDiscoverySection
          lang={lang}
          activeCategory={activeCategory}
          publicPricing={publicPricing}
          onSelectCategory={setActiveCategory}
          onBookService={(svc) =>
            handleOpenBooking(svc, svc.delivery === 'doorstep' ? 'doorstep' : 'centre')
          }
          onViewDetails={(svc) => setDetailService(svc)}
        />

        <SmartWorkflowSection
          lang={lang}
          onStartBooking={() => handleOpenBooking()}
          onOpenTracker={() => handleOpenTrack()}
        />

        <ComputerRepairSection
          lang={lang}
          onBookDoorstepRepair={() => {
            setBookingServiceId('computer-repair');
            setBookingMode('doorstep');
            setBookingModalOpen(true);
          }}
        />

        <PhotoPrintingSection
          lang={lang}
          onBookPhotoPrint={() => {
            setBookingServiceId('passport-photo');
            setBookingMode('centre');
            setBookingModalOpen(true);
          }}
        />

        <PWAAppShowcaseSection lang={lang} />

        <TrustTimelineSection lang={lang} />

        <ProprietorSection lang={lang} credentials={businessCredentials} />

        <ContactSection lang={lang} />
      </main>

      <Footer
        lang={lang}
        credentials={businessCredentials}
        onOpenBooking={() => handleOpenBooking()}
        onOpenTrack={() => handleOpenTrack()}
        onOpenLogin={() => setLoginModalOpen(true)}
        onOpenAdmin={handleOpenAdmin}
        onSelectCategory={handleFooterCategorySelect}
      />

      {/* Interactive Modals */}
      <BookingModal
        isOpen={bookingModalOpen}
        lang={lang}
        initialServiceId={bookingServiceId}
        initialMode={bookingMode}
        customerProfile={customer}
        publicPricing={publicPricing}
        publicDeliveryRates={publicDeliveryRates}
        onClose={() => setBookingModalOpen(false)}
        onSaveBooking={handleSaveBooking}
        onSwitchToTrack={(refId) => handleOpenTrack(refId)}
        onOpenReceipt={(booking) => setReceiptBooking(booking)}
      />

      <TrackModal
        isOpen={trackModalOpen}
        lang={lang}
        bookings={bookings}
        initialQuery={trackInitialQuery}
        onClose={() => setTrackModalOpen(false)}
        onOpenReceipt={(booking) => setReceiptBooking(booking)}
      />

      <LoginModal
        isOpen={loginModalOpen}
        lang={lang}
        customer={customer}
        bookings={bookings}
        unreadNotificationCount={unreadNotificationCount}
        onClose={() => setLoginModalOpen(false)}
        onCustomerChange={setCustomer}
        onSignOut={handleSignOut}
        onContinueAsGuestBook={() => handleOpenBooking()}
        onOpenTrack={(refId) => handleOpenTrack(refId || '')}
        onOpenNotifications={() => {
          setLoginModalOpen(false);
          setNotifModalOpen(true);
          void refreshNotifications();
        }}
        onOpenReceipt={(booking) => setReceiptBooking(booking)}
        onOpenAdmin={handleOpenAdmin}
        onGoToContact={() => {
          setLoginModalOpen(false);
          scrollToSection('contact');
        }}
      />

      <CustomerNotificationCenterModal
        isOpen={notifModalOpen}
        lang={lang}
        customer={customer}
        firebaseUser={firebaseUser}
        notifications={publicNotifications}
        preference={notificationPref}
        channelConfig={notificationChannelConfig}
        loading={notificationsLoading}
        onClose={() => setNotifModalOpen(false)}
        onRefresh={refreshNotifications}
        onMarkRead={handleMarkNotificationsRead}
        onSavePreferences={handleSaveNotificationPreferences}
        onOpenBookingFromAlert={handleOpenBookingFromAlert}
      />

      <ServiceDetailModal
        service={detailService}
        lang={lang}
        publicPricing={publicPricing}
        onClose={() => setDetailService(null)}
        onBookService={(svc) =>
          handleOpenBooking(svc, svc.delivery === 'doorstep' ? 'doorstep' : 'centre')
        }
      />

      <AdminDashboardModal
        isOpen={adminModalOpen}
        lang={lang}
        businessCredentials={businessCredentials}
        onClose={() => setAdminModalOpen(false)}
        onPricingChanged={handlePricingChanged}
        onNotificationsChanged={() => void refreshNotifications()}
        onCredentialsChanged={setBusinessCredentials}
        onOpenReceipt={(booking) => setReceiptBooking(booking)}
      />

      <ReceiptModal
        booking={receiptBooking}
        lang={lang}
        onClose={() => setReceiptBooking(null)}
      />

      <PWAInstallBanner lang={lang} suppressed={anyModalOpen} />

      <OfflineIndicator lang={lang} />

      <MobileBottomNav
        lang={lang}
        bookingCount={bookings.length}
        bookingModalOpen={bookingModalOpen}
        trackModalOpen={trackModalOpen}
        loginModalOpen={loginModalOpen}
        onGoHome={handleBottomGoHome}
        onGoServices={handleBottomGoServices}
        onOpenBooking={() => handleOpenBooking()}
        onOpenTrack={() => handleOpenTrack()}
        onOpenProfile={() => {
          setBookingModalOpen(false);
          setTrackModalOpen(false);
          setDetailService(null);
          setLoginModalOpen(true);
        }}
      />
    </div>
  );
}
