import React, { useEffect, useMemo, useState } from 'react';
import { Bell, CalendarCheck2, CheckCircle2, Clock, Info, LogIn, LogOut, MapPin, MessageCircle, Phone, Printer, SearchCheck, ShieldCheck, User, UserPlus, X } from 'lucide-react';
import type { BookingRequest, CustomerProfile, Language } from '../types.ts';
import { ORDER_STATUS_FLOW } from '../data/pricingMaster';
import { BUSINESS_INFO } from '../data/translations';
import {
  buildWhatsAppUrl,
  isValidIndianPhone,
  registerCustomerProfile,
  signInCustomerByPhone,
} from '../utils/storage';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface LoginModalProps {
  isOpen: boolean;
  lang: Language;
  customer: CustomerProfile | null;
  bookings: BookingRequest[];
  unreadNotificationCount: number;
  onClose: () => void;
  onCustomerChange: (customer: CustomerProfile | null) => void;
  onSignOut: () => void;
  onContinueAsGuestBook: () => void;
  onOpenTrack: (refId?: string) => void;
  onOpenNotifications: () => void;
  onOpenReceipt: (booking: BookingRequest) => void;
  onOpenAdmin: () => void;
  onGoToContact: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  lang,
  customer,
  bookings,
  unreadNotificationCount,
  onClose,
  onCustomerChange,
  onSignOut,
  onContinueAsGuestBook,
  onOpenTrack,
  onOpenNotifications,
  onOpenReceipt,
  onOpenAdmin,
  onGoToContact,
}) => {
  const [authTab, setAuthTab] = useState<'login' | 'register'>('register');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const customerBookings = useMemo(() => {
    if (!customer) return bookings;
    const matching = bookings.filter((b) => b.phone === customer.phone);
    return matching.length > 0 ? matching : bookings;
  }, [bookings, customer]);

  if (!isOpen) return null;

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError(
        lang === 'hi' ? 'कृपया अपना पूरा नाम दर्ज करें।' : 'Please enter your full name.'
      );
      return;
    }
    if (!isValidIndianPhone(phone)) {
      setError(
        lang === 'hi'
          ? 'कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।'
          : 'Please enter a valid 10-digit Indian mobile number.'
      );
      return;
    }
    if (location.trim().length < 2) {
      setError(
        lang === 'hi'
          ? 'कृपया अपना गाँव, वार्ड या क्षेत्र दर्ज करें।'
          : 'Please enter your village, ward, or area.'
      );
      return;
    }

    const saved = registerCustomerProfile({ name, phone, location });
    setError('');
    setName('');
    setPhone('');
    setLocation('');
    onCustomerChange(saved);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidIndianPhone(phone)) {
      setError(
        lang === 'hi'
          ? 'कृपया पंजीकृत 10 अंकों का मोबाइल नंबर दर्ज करें।'
          : 'Please enter your registered 10-digit mobile number.'
      );
      return;
    }
    const found = signInCustomerByPhone(phone);
    if (!found) {
      setError(
        lang === 'hi'
          ? 'इस डिवाइस पर यह नंबर पंजीकृत नहीं मिला। कृपया नया प्रोफ़ाइल रजिस्टर करें।'
          : 'No profile found on this device for this number. Please switch to Register.'
      );
      return;
    }
    setError('');
    setPhone('');
    onCustomerChange(found);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-portal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030818]/80 p-3 backdrop-blur-md sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-cyan-500/20 bg-white shadow-[0_32px_90px_-20px_rgba(3,8,24,0.75)] dark:border-cyan-400/20 dark:bg-[#08132B]">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-6 py-4 backdrop-blur-md dark:border-cyan-500/15 dark:bg-[#08132B]/95">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <div>
              <h2
                id="customer-portal-title"
                className="font-display text-base font-bold text-[#050C24] sm:text-lg dark:text-white"
              >
                {customer
                  ? lang === 'hi'
                    ? 'ग्राहक डैशबोर्ड'
                    : 'Customer Dashboard'
                  : lang === 'hi'
                    ? 'ग्राहक लॉगिन व रजिस्ट्रेशन'
                    : 'Customer Account & Dashboard'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-cyan-200/70">
                {customer
                  ? lang === 'hi'
                    ? 'आपके सहेजे गए अनुरोध व त्वरित सेवाएं'
                    : 'Your saved requests, quick booking & WhatsApp desk'
                  : lang === 'hi'
                    ? 'त्वरित बुकिंग और अनुरोध ट्रैकिंग के लिए प्रोफ़ाइल बनाएं'
                    : 'Register or sign in on this device for faster bookings'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'hi' ? 'बंद करें' : 'Close'}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-cyan-500/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">
          {customer ? (
            /* SIGNED-IN CUSTOMER DASHBOARD */
            <div className="space-y-5">
              {/* Profile Summary Card */}
              <div className="relative overflow-hidden rounded-2xl border border-cyan-400/25 bg-gradient-to-br from-[#050E26] via-[#0B1E4B] to-[#133682] p-5 text-white">
                <div
                  aria-hidden="true"
                  className="bg-tech-grid pointer-events-none absolute inset-0 opacity-25"
                />
                <div className="relative flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/35 bg-cyan-400/15 font-display text-lg font-bold text-cyan-200">
                      {customer.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-lg font-bold text-white">{customer.name}</p>
                      <p className="font-mono-num text-xs text-cyan-200/90">
                        +91 {customer.phone}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-blue-100/80">
                        <MapPin className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                        <span>{customer.location}</span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{lang === 'hi' ? 'साइन आउट' : 'Sign Out'}</span>
                  </button>
                </div>
              </div>

              {/* Compact KPI Strip */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-200/80 bg-[#F4F8FF] p-4 dark:border-cyan-500/15 dark:bg-[#0B1938]">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {lang === 'hi' ? 'सहेजे गए अनुरोध' : 'Saved Requests'}
                  </p>
                  <p className="font-mono-num mt-1 font-display text-2xl font-bold text-[#050C24] dark:text-white">
                    {customerBookings.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-[#F4F8FF] p-4 dark:border-cyan-500/15 dark:bg-[#0B1938]">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {lang === 'hi' ? 'केंद्र हेल्पलाइन' : 'Centre Helpline'}
                  </p>
                  <a
                    href={`tel:${BUSINESS_INFO.phonePrimary}`}
                    className="font-mono-num mt-1 block font-display text-base font-bold text-[#1D4ED8] hover:underline dark:text-cyan-300"
                  >
                    {BUSINESS_INFO.phonePrimary}
                  </a>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={onContinueAsGuestBook}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#0891B2] px-4 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
                >
                  <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'नई सेवा बुक करें' : 'Book New Service'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenTrack()}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-[#050C24] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-cyan-500/20 dark:bg-[#0B1938] dark:text-white dark:hover:border-cyan-400"
                >
                  <SearchCheck className="h-4 w-4 text-[#0891B2] dark:text-cyan-300" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'आवेदन ट्रैक करें' : 'Track Application'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenNotifications}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-cyan-300/80 bg-cyan-50/80 px-4 text-sm font-semibold text-[#050C24] transition-colors hover:border-[#0891B2] hover:bg-cyan-100/70 sm:col-span-2 dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-100 dark:hover:border-cyan-400"
                >
                  <Bell className="h-4 w-4 text-[#0891B2] dark:text-cyan-300" aria-hidden="true" />
                  <span>
                    {lang === 'hi'
                      ? 'सूचनाएं व सरकारी जॉब अलर्ट देखें'
                      : 'Notifications & Govt Job Alerts'}
                  </span>
                  {unreadNotificationCount > 0 && (
                    <span className="font-mono-num rounded-md bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">
                      {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
                    </span>
                  )}
                </button>
              </div>

              {/* Saved Bookings List */}
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-[#050C24] dark:text-white">
                    {lang === 'hi' ? 'मेरे सहेजे गए बुकिंग अनुरोध' : 'My Recent Service Requests'}
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'hi' ? 'इस डिवाइस पर सहेजा गया' : 'Saved on this device'}
                  </span>
                </div>

                {customerBookings.length === 0 ? (
                  <div className="mt-3 rounded-2xl border border-dashed border-slate-300 p-6 text-center dark:border-cyan-500/25">
                    <Clock className="mx-auto h-6 w-6 text-slate-400" aria-hidden="true" />
                    <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                      {lang === 'hi'
                        ? 'अभी तक कोई बुकिंग अनुरोध सहेजा नहीं गया है।'
                        : 'No saved booking requests yet.'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'hi'
                        ? 'कोई भी सेवा बुक करें — आपका विवरण अपने-आप भर जाएगा।'
                        : 'Book any service and your profile details will pre-fill automatically.'}
                    </p>
                  </div>
                ) : (
                  <ul className="mt-3 space-y-2.5">
                    {customerBookings.slice(0, 6).map((item) => {
                      const waUrl = buildWhatsAppUrl(
                        BUSINESS_INFO.whatsappNumber,
                        lang === 'hi'
                          ? `नमस्ते नेहा एंटरप्राइज। मेरा रेफरेंस ID ${item.refId} (${item.serviceNameHi}) है। कृपया स्टेटस बताएं।`
                          : `Namaste Neha Enterprise. My Reference ID is ${item.refId} (${item.serviceNameEn}). Please share an update.`
                      );
                      return (
                        <li
                          key={item.refId}
                          className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-[#F4F8FF] p-4 sm:flex-row sm:items-center dark:border-cyan-500/15 dark:bg-[#0B1938]"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-mono-num font-bold text-[#1D4ED8] dark:text-cyan-300">
                                {item.refId}
                              </span>
                              <span aria-hidden="true" className="text-slate-400">
                                ·
                              </span>
                              <span className="text-slate-500 dark:text-slate-400">
                                {(() => {
                                  const stage = ORDER_STATUS_FLOW.find((s) => s.id === item.status);
                                  return stage
                                    ? stage.label[lang]
                                    : lang === 'hi'
                                      ? 'बुकिंग प्राप्त'
                                      : 'Booking Received';
                                })()}
                              </span>
                            </div>
                            <p className="mt-1 truncate font-display text-sm font-semibold text-[#050C24] dark:text-white">
                              {lang === 'en' ? item.serviceNameEn : item.serviceNameHi}
                            </p>
                          </div>
                          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onOpenReceipt(item)}
                              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:border-[#0891B2] hover:text-[#0891B2] dark:border-cyan-500/20 dark:bg-[#08132B] dark:text-slate-200"
                            >
                              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{lang === 'hi' ? 'रसीद' : 'Receipt'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenTrack(item.refId)}
                              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-cyan-500/20 dark:bg-[#08132B] dark:text-slate-200"
                            >
                              <SearchCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{lang === 'hi' ? 'ट्रैक' : 'Track'}</span>
                            </button>
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#0B1E4B] px-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] dark:bg-cyan-500/20 dark:text-cyan-200 dark:hover:bg-cyan-500/30"
                            >
                              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>WhatsApp</span>
                            </a>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Honest Device Storage Note */}
              <div className="flex items-start gap-2.5 rounded-2xl border border-cyan-200/80 bg-cyan-50/60 p-3.5 text-xs text-slate-700 dark:border-cyan-500/20 dark:bg-cyan-950/25 dark:text-cyan-100/85">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0891B2] dark:text-cyan-300"
                  aria-hidden="true"
                />
                <span>
                  {lang === 'hi'
                    ? 'यह ग्राहक डैशबोर्ड आपके डिवाइस पर सुरक्षित रूप से काम करता है। लाइव ऑर्डर कन्फर्मेशन के लिए WhatsApp या केंद्र से संपर्क करें।'
                    : 'This dashboard stores your profile and draft requests securely on your device. Send requests on WhatsApp for live desk confirmation.'}
                </span>
              </div>

              <PWAInstallButton lang={lang} variant="drawer" />

              <div className="border-t border-slate-200/80 pt-3 text-center dark:border-cyan-500/15">
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-[#1D4ED8] dark:text-slate-400 dark:hover:text-cyan-300"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {lang === 'hi'
                      ? 'स्टाफ / एडमिन डैशबोर्ड खोलें'
                      : 'Staff / Admin Portal'}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            /* SIGN IN / REGISTER VIEW */
            <div>
              {/* Segmented Auth Tabs */}
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-[#050C24]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('register');
                    setError('');
                  }}
                  className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    authTab === 'register'
                      ? 'bg-white text-[#050C24] shadow-sm dark:bg-[#102552] dark:text-cyan-200'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'नया रजिस्ट्रेशन' : 'Create Profile'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setError('');
                  }}
                  className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    authTab === 'login'
                      ? 'bg-white text-[#050C24] shadow-sm dark:bg-[#102552] dark:text-cyan-200'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'साइन इन करें' : 'Sign In'}</span>
                </button>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
                >
                  {error}
                </div>
              )}

              {authTab === 'register' ? (
                <form onSubmit={handleRegister} noValidate className="mt-4 space-y-3.5">
                  <div>
                    <label
                      htmlFor="cust-reg-name"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {lang === 'hi' ? 'पूरा नाम' : 'Full Name'}
                    </label>
                    <input
                      id="cust-reg-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={lang === 'hi' ? 'जैसे: रमेश कुमार' : 'e.g. Ramesh Kumar'}
                      className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#1D4ED8] dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white dark:focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cust-reg-phone"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {lang === 'hi' ? 'मोबाइल नंबर (10 अंक)' : 'Mobile Number (10 digits)'}
                    </label>
                    <input
                      id="cust-reg-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={14}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="97093XXXXX"
                      className="font-mono-num mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#1D4ED8] dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white dark:focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cust-reg-location"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {lang === 'hi' ? 'गाँव / वार्ड / क्षेत्र' : 'Village / Ward / Area'}
                    </label>
                    <input
                      id="cust-reg-location"
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder={
                        lang === 'hi'
                          ? 'लौकहा बाजार, मधुबनी'
                          : 'Laukaha Bazar, Madhubani'
                      }
                      className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#1D4ED8] dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white dark:focus:border-cyan-400"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#0891B2] px-5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
                  >
                    <User className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {lang === 'hi'
                        ? 'प्रोफ़ाइल बनाएं और डैशबोर्ड खोलें'
                        : 'Create Profile & Open Dashboard'}
                    </span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLogin} noValidate className="mt-4 space-y-3.5">
                  <div>
                    <label
                      htmlFor="cust-login-phone"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {lang === 'hi' ? 'पंजीकृत मोबाइल नंबर' : 'Registered Mobile Number'}
                    </label>
                    <input
                      id="cust-login-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={14}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="97093XXXXX"
                      className="font-mono-num mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#1D4ED8] dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white dark:focus:border-cyan-400"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#0891B2] px-5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>{lang === 'hi' ? 'डैशबोर्ड खोलें' : 'Open My Dashboard'}</span>
                  </button>
                </form>
              )}

              {/* Transparent On-Device Architecture Notice */}
              <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-cyan-200/80 bg-cyan-50/60 p-3.5 text-xs text-slate-700 dark:border-cyan-500/20 dark:bg-cyan-950/25 dark:text-cyan-100/85">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0891B2] dark:text-cyan-300"
                  aria-hidden="true"
                />
                <span>
                  {lang === 'hi'
                    ? 'आपकी प्रोफ़ाइल और सहेजी गई बुकिंग इसी डिवाइस पर सुरक्षित रहती हैं। बिना अकाउंट के भी आप तुरंत सेवा बुक कर सकते हैं।'
                    : 'Profiles are saved locally on your device for quick auto-fill and request tracking (cloud sync ready). You can also book immediately as a guest.'}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={onContinueAsGuestBook}
                  className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#050C24] hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-slate-100"
                >
                  <CalendarCheck2 className="h-3.5 w-3.5 text-[#0891B2] dark:text-cyan-300" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'अतिथि के रूप में बुक करें' : 'Continue as Guest'}</span>
                </button>
                <button
                  type="button"
                  onClick={onGoToContact}
                  className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#050C24] hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-slate-100"
                >
                  <Phone className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-cyan-300" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'केंद्र से संपर्क करें' : 'Contact Helpdesk'}</span>
                </button>
              </div>

              <div className="mt-4 border-t border-slate-200/80 pt-3 text-center dark:border-cyan-500/15">
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-[#1D4ED8] dark:text-slate-400 dark:hover:text-cyan-300"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {lang === 'hi'
                      ? 'क्या आप एडमिन / स्टाफ हैं? एडमिन पोर्टल खोलें'
                      : 'Authorized Staff? Open Admin Portal'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
