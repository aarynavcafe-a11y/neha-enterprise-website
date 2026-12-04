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
  PortalSectionId,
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
  fetchPublicNotificationBySlug,
  fetchPublicNotifications,
  getOrCreateSubscriberKey,
  loadCachedPreferences,
  loadCachedReadIds,
  markNotificationsRead,
  saveCustomerPreferences,
} from './services/notificationApi';
import { getBrowserPushPermission } from './utils/pushNotifications';
import { applySeoForPortalView } from './utils/seo';
import { subscribeToFirebaseAuth } from './firebase';
import { PORTAL_SECTIONS } from './data/notificationCatalog';
import { SERVICES } from './data/services';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { JobEducationPortalSection } from './components/JobEducationPortalSection';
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
import { NotificationDetailModal } from './components/NotificationDetailModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { MobileBottomNav } from './components/MobileBottomNav';
import { PWASplashScreen } from './components/PWASplashScreen';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { CustomerNotificationCenterModal } from './components/CustomerNotificationCenterModal';

const VALID_PORTAL_SECTIONS = new Set<PortalSectionId>(PORTAL_SECTIONS.map((s) => s.id));

function parsePortalRoute(pathname: string): {
  section: PortalSectionId;
  seoSection: PortalSectionId | null;
  updateSlug: string | null;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/job-education-update') {
    return { section: 'latest-updates', seoSection: 'latest-updates', updateSlug: null };
  }
  if (clean.startsWith('/job-education-update/')) {
    const rawSection = clean.slice('/job-education-update/'.length) as PortalSectionId;
    if (VALID_PORTAL_SECTIONS.has(rawSection)) {
      return { section: rawSection, seoSection: rawSection, updateSlug: null };
    }
    return { section: 'latest-updates', seoSection: 'latest-updates', updateSlug: null };
  }
  if (clean.startsWith('/update/')) {
    const rawSlug = clean.slice('/update/'.length);
    let decoded = rawSlug;
    try {
      decoded = decodeURIComponent(rawSlug);
    } catch {
      decoded = rawSlug;
    }
    return { section: 'latest-updates', seoSection: null, updateSlug: decoded || null };
  }
  return { section: 'latest-updates', seoSection: null, updateSlug: null };
}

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

  const initialRoute = useMemo(
    () =>
      typeof window !== 'undefined'
        ? parsePortalRoute(window.location.pathname)
        : { section: 'latest-updates' as PortalSectionId, seoSection: null, updateSlug: null },
    []
  );
  const [activePortalSection, setActivePortalSection] = useState<PortalSectionId>(
    initialRoute.section
  );
  const [seoPortalSection, setSeoPortalSection] = useState<PortalSectionId | null>(
    initialRoute.seoSection
  );
  const [selectedNotification, setSelectedNotification] = useState<NotificationRecord | null>(null);
  const [pendingRouteSlug, setPendingRouteSlug] = useState<string | null>(initialRoute.updateSlug);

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
    receiptBooking !== null ||
    selectedNotification !== null;

  // Dynamic SEO titles, meta descriptions, canonical URLs, and verified JSON-LD
  useEffect(() => {
    applySeoForPortalView({
      lang,
      activeNotification: selectedNotification,
      activeSection: seoPortalSection,
    });
  }, [lang, selectedNotification, seoPortalSection]);

  // Resolve direct deep link to /update/:slug
  useEffect(() => {
    if (!pendingRouteSlug) return;
    const localMatch = publicNotifications.find(
      (n) => n.slug === pendingRouteSlug || n.id === pendingRouteSlug
    );
    if (localMatch) {
      setSelectedNotification(localMatch);
      setPendingRouteSlug(null);
      return;
    }
    let active = true;
    void fetchPublicNotificationBySlug(pendingRouteSlug).then((item) => {
      if (!active) return;
      if (item) {
        setSelectedNotification(item);
      }
      setPendingRouteSlug(null);
    });
    return () => {
      active = false;
    };
  }, [pendingRouteSlug, publicNotifications]);

  // Sync browser Back/Forward navigation for portal routes and scroll on direct portal entry
  useEffect(() => {
    if (initialRoute.seoSection) {
      const timer = window.setTimeout(() => {
        document.getElementById('job-education-update')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [initialRoute.seoSection]);

  useEffect(() => {
    const onPopState = () => {
      const parsed = parsePortalRoute(window.location.pathname);
      setActivePortalSection(parsed.section);
      setSeoPortalSection(parsed.seoSection);
      if (parsed.updateSlug) {
        setPendingRouteSlug(parsed.updateSlug);
      } else {
        setSelectedNotification(null);
        setPendingRouteSlug(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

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

  const handleSelectPortalSection = useCallback((sectionId: PortalSectionId) => {
    setBookingModalOpen(false);
    setTrackModalOpen(false);
    setLoginModalOpen(false);
    setAdminModalOpen(false);
    setNotifModalOpen(false);
    setDetailService(null);
    setSelectedNotification(null);
    setActivePortalSection(sectionId);
    setSeoPortalSection(sectionId);
    try {
      const targetPath =
        sectionId === 'latest-updates'
          ? '/job-education-update'
          : `/job-education-update/${sectionId}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ sectionId }, '', targetPath);
      }
    } catch {
      // Ignore history API error in restricted frames
    }
    document.getElementById('job-education-update')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleOpenNotification = useCallback((item: NotificationRecord) => {
    setSelectedNotification(item);
    try {
      const slug = item.slug || item.id;
      const targetPath = `/update/${encodeURIComponent(slug)}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ notificationId: item.id }, '', targetPath);
      }
    } catch {
      // Ignore history API error in restricted frames
    }
  }, []);

  const handleCloseNotification = useCallback(() => {
    setSelectedNotification(null);
    try {
      const fallbackPath = seoPortalSection
        ? seoPortalSection === 'latest-updates'
          ? '/job-education-update'
          : `/job-education-update/${seoPortalSection}`
        : '/';
      if (window.location.pathname.startsWith('/update/')) {
        window.history.pushState({}, '', fallbackPath);
      }
    } catch {
      // Ignore history API error
    }
  }, [seoPortalSection]);

  const handleOpenAdmin = () => {
    setBookingModalOpen(false);
    setTrackModalOpen(false);
    setLoginModalOpen(false);
    setNotifModalOpen(false);
    setDetailService(null);
    setSelectedNotification(null);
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
    setSelectedNotification(null);
    setSeoPortalSection(null);
    try {
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', '/');
      }
    } catch {
      // Ignore history API error
    }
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
    setSelectedNotification(null);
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
        onSelectPortalSection={handleSelectPortalSection}
      />

      <main id="main-content">
        <HeroSection
          lang={lang}
          onOpenBooking={() => handleOpenBooking()}
          onOpenTrack={() => handleOpenTrack()}
          onExploreServices={() => scrollToSection('all-services')}
        />

        <JobEducationPortalSection
          lang={lang}
          notifications={publicNotifications}
          loading={notificationsLoading}
          activeSection={activePortalSection}
          onSelectSection={handleSelectPortalSection}
          onOpenNotification={handleOpenNotification}
          onOpenAlertPreferences={() => {
            setNotifModalOpen(true);
            void refreshNotifications();
          }}
          onBookFormHelp={(serviceId) => handleOpenBookingFromAlert(serviceId)}
          onRefresh={() => void refreshNotifications()}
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
        onSelectPortalSection={handleSelectPortalSection}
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

      <NotificationDetailModal
        lang={lang}
        notification={selectedNotification}
        onClose={handleCloseNotification}
        onBookHelp={(serviceId) => {
          handleCloseNotification();
          handleOpenBookingFromAlert(serviceId);
        }}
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
