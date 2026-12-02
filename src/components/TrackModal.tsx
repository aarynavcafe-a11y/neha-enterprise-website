import React, { useEffect, useState } from 'react';
import { Check, Clock, FileText, MessageCircle, Phone, Printer, Search, X } from 'lucide-react';
import type { BookingRequest, Language } from '../types.ts';
import {
  DELIVERY_UNCONFIRMED_MESSAGE,
  FULFILLMENT_OPTIONS,
  ORDER_STATUS_FLOW,
  PAYMENT_METHODS,
  PAYMENT_STATUS_LABELS,
  formatINR,
} from '../data/pricingMaster';
import { BUSINESS_INFO, TRANSLATIONS } from '../data/translations';
import { trackBookingOnServer } from '../services/apiClient';
import { buildWhatsAppUrl } from '../utils/storage';

interface TrackModalProps {
  isOpen: boolean;
  lang: Language;
  bookings: BookingRequest[];
  initialQuery?: string;
  onClose: () => void;
  onOpenReceipt: (booking: BookingRequest) => void;
}

export const TrackModal: React.FC<TrackModalProps> = ({
  isOpen,
  lang,
  bookings,
  initialQuery = '',
  onClose,
  onOpenReceipt,
}) => {
  const t = TRANSLATIONS[lang].trackModal;
  const [query, setQuery] = useState(initialQuery);
  const [verifyPhone, setVerifyPhone] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverResult, setServerResult] = useState<BookingRequest | null>(null);

  const performLookup = async (rawQuery: string, rawPhone?: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;
    setHasSearched(true);
    setLoading(true);
    setServerResult(null);
    try {
      // If query looks like a Booking ID, verify live status on server
      if (/^ne-/i.test(trimmed)) {
        const localMatch = bookings.find(
          (b) => b.refId.toLowerCase() === trimmed.toLowerCase()
        );
        const phoneToVerify = (rawPhone ?? verifyPhone).replace(/\D/g, '') || localMatch?.phone;
        const res = await trackBookingOnServer(trimmed, phoneToVerify);
        if (res?.booking) {
          setServerResult(res.booking);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setQuery(initialQuery);
      setVerifyPhone('');
      setServerResult(null);
      if (initialQuery.trim()) {
        void performLookup(initialQuery, '');
      } else {
        setHasSearched(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialQuery]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();
  const digitsOnly = query.replace(/\D/g, '');

  const localMatched = trimmed
    ? bookings.filter(
        (b) =>
          b.refId.toLowerCase().includes(trimmed) ||
          (digitsOnly.length >= 6 && b.phone.includes(digitsOnly))
      )
    : [];

  // Merge live server status with local record (server takes precedence for latest admin updates)
  const matchedBookings: BookingRequest[] = (() => {
    if (!serverResult) return localMatched;
    const others = localMatched.filter(
      (b) => b.refId.toUpperCase() !== serverResult.refId.toUpperCase()
    );
    return [serverResult, ...others];
  })();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void performLookup(query);
  };

  const statusWhatsAppLink = buildWhatsAppUrl(
    BUSINESS_INFO.whatsappNumber,
    lang === 'hi'
      ? `नमस्ते नेहा एंटरप्राइज, लौकहा। कृपया मेरे बुकिंग आईडी (${query.trim() || 'Booking ID'}) का ताज़ा स्टेटस बताएं।`
      : `Namaste Neha Enterprise, Laukaha. Please share the latest status for my Booking ID: ${query.trim() || '(Booking ID)'}`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="track-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030816]/75 p-3 backdrop-blur-sm sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200/90 bg-white shadow-[0_30px_90px_-20px_rgba(5,11,24,0.65)] dark:border-blue-900/70 dark:bg-[#0B162F]">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-6 py-4 backdrop-blur-md dark:border-blue-900/60 dark:bg-[#0B162F]/95">
          <div>
            <h2
              id="track-modal-title"
              className="font-display text-lg font-bold text-[#0A1A40] sm:text-xl dark:text-white"
            >
              {t.title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{t.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-blue-950 dark:hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <form onSubmit={handleSearch} className="space-y-2.5">
            <label
              htmlFor="track-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {t.inputLabel}
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                id="track-input"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (hasSearched) setHasSearched(false);
                }}
                placeholder={t.inputPlaceholder}
                className="font-mono-num h-11 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400"
              />
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#0F2557] to-[#1D4ED8] px-5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95 disabled:opacity-60"
                >
                  <Search className="h-4 w-4 text-cyan-200" aria-hidden="true" />
                  <span>{loading ? (lang === 'hi' ? 'खोज रहे हैं...' : 'Checking...') : t.searchBtn}</span>
                </button>
              </div>
              <div className="pt-1">
                <label
                  htmlFor="track-verify-phone"
                  className="block text-[11px] font-medium text-slate-500 dark:text-slate-400"
                >
                  {lang === 'hi'
                    ? 'पंजीकृत मोबाइल नंबर (वैकल्पिक — पूरी रसीद देखने के लिए)'
                    : 'Registered Mobile Number (Optional — to view unmasked receipt details)'}
                </label>
                <input
                  id="track-verify-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={14}
                  value={verifyPhone}
                  onChange={(e) => setVerifyPhone(e.target.value)}
                  placeholder={lang === 'hi' ? '10 अंकों का मोबाइल नंबर' : '10-digit mobile number'}
                  className="font-mono-num mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white sm:max-w-xs dark:border-blue-900/60 dark:bg-[#081228] dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>
            </form>

          {/* Search Results with Full 8-Stage Progress Tracker */}
          {hasSearched && trimmed && !loading && (
            <div className="mt-5">
              {matchedBookings.length > 0 ? (
                <div className="space-y-4">
                  {matchedBookings.map((item) => {
                    const currentIndex = Math.max(
                      0,
                      ORDER_STATUS_FLOW.findIndex((s) => s.id === item.status)
                    );
                    const currentStage = ORDER_STATUS_FLOW[currentIndex];
                    const fulfillment =
                      FULFILLMENT_OPTIONS.find((f) => f.id === item.fulfillmentMode) ||
                      FULFILLMENT_OPTIONS[0];
                    const paymentMeta =
                      PAYMENT_METHODS.find((m) => m.id === item.paymentMethod) ||
                      PAYMENT_METHODS[0];

                    return (
                      <div
                        key={item.refId}
                        className="rounded-2xl border border-cyan-200/80 bg-slate-50/90 p-5 dark:border-cyan-500/25 dark:bg-[#081228]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono-num text-base font-bold text-[#0A1A40] dark:text-cyan-300">
                            {item.refId}
                          </span>
                          <span className="rounded-lg bg-blue-100 px-2.5 py-1 text-xs font-semibold text-[#1D4ED8] dark:bg-cyan-500/20 dark:text-cyan-200">
                            {currentStage.label[lang]}
                          </span>
                        </div>

                        <p className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                          {lang === 'en'
                            ? item.pricingItemLabelEn || item.serviceNameEn
                            : item.pricingItemLabelHi || item.serviceNameHi}
                        </p>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                          {item.customerName} ·{' '}
                          <span className="font-mono-num">{item.phone}</span> ·{' '}
                          {fulfillment.label[lang]}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {new Date(item.createdAt).toLocaleString(
                              lang === 'hi' ? 'hi-IN' : 'en-IN'
                            )}
                          </span>
                        </p>

                        {/* Compact Financial & Payment Summary */}
                        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs sm:grid-cols-3 dark:border-blue-900/60 dark:bg-[#0B162F]">
                          <div>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">
                              {lang === 'hi' ? 'अनुमानित कुल' : 'Estimated Total'}
                            </p>
                            <p className="font-mono-num font-bold text-slate-900 dark:text-white">
                              {item.pricing.estimatedTotal !== null
                                ? formatINR(item.pricing.estimatedTotal)
                                : lang === 'hi'
                                  ? 'पुष्टि लंबित'
                                  : 'To be confirmed'}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">
                              {lang === 'hi' ? 'भुगतान स्थिति' : 'Payment Status'}
                            </p>
                            <p className="font-semibold text-[#0891B2] dark:text-cyan-300">
                              {PAYMENT_STATUS_LABELS[item.paymentStatus][lang]}
                            </p>
                          </div>
                          <div className="col-span-2 sm:col-span-1">
                            <p className="text-[10px] text-slate-500 dark:text-slate-400">
                              {lang === 'hi' ? 'माध्यम' : 'Method'}
                            </p>
                            <p className="truncate font-medium text-slate-700 dark:text-slate-200">
                              {paymentMeta.label[lang]}
                            </p>
                          </div>
                        </div>

                        {!item.pricing.deliveryChargeConfirmed && (
                          <p className="mt-2 text-[11px] text-amber-700 dark:text-amber-300">
                            {DELIVERY_UNCONFIRMED_MESSAGE[lang]}
                          </p>
                        )}

                        {item.attachedDocs && item.attachedDocs.length > 0 && (
                          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                            <FileText
                              className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8] dark:text-cyan-400"
                              aria-hidden="true"
                            />
                            <span className="font-semibold">{t.attachedDocsLabel}:</span>
                            <span>{item.attachedDocs.map((d) => d.name).join(', ')}</span>
                          </div>
                        )}

                        {/* Full 8-Stage Visual Timeline */}
                        <div className="mt-4 border-t border-slate-200/80 pt-4 dark:border-blue-900/60">
                          <ol className="space-y-2.5">
                            {ORDER_STATUS_FLOW.map((stage, idx) => {
                              const isDone = idx < currentIndex || item.status === 'closed';
                              const isCurrent = idx === currentIndex && item.status !== 'closed';
                              return (
                                <li key={stage.id} className="relative flex items-start gap-3">
                                  {idx < ORDER_STATUS_FLOW.length - 1 && (
                                    <span
                                      aria-hidden="true"
                                      className={`absolute top-6 bottom-[-12px] left-3 w-0.5 ${
                                        isDone
                                          ? 'bg-emerald-500'
                                          : 'bg-slate-200 dark:bg-blue-900'
                                      }`}
                                    />
                                  )}
                                  <span
                                    className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${
                                      isDone
                                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                        : isCurrent
                                          ? 'border-[#1D4ED8] bg-blue-500/15 text-[#1D4ED8] dark:border-cyan-400 dark:text-cyan-300'
                                          : 'border-slate-300 bg-white text-slate-400 dark:border-blue-900 dark:bg-[#0C1832] dark:text-slate-500'
                                    }`}
                                  >
                                    {isDone ? (
                                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                    ) : isCurrent ? (
                                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                    ) : (
                                      <span className="font-mono-num">{idx + 1}</span>
                                    )}
                                  </span>
                                  <div className="min-w-0 pt-0.5">
                                    <p
                                      className={`text-xs font-semibold ${
                                        isDone || isCurrent
                                          ? 'text-slate-900 dark:text-white'
                                          : 'text-slate-500 dark:text-slate-400'
                                      }`}
                                    >
                                      {stage.label[lang]}
                                    </p>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                      {stage.shortDesc[lang]}
                                    </p>
                                  </div>
                                </li>
                              );
                            })}
                          </ol>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200/80 pt-3.5 dark:border-blue-900/60">
                          <button
                            type="button"
                            onClick={() => onOpenReceipt(item)}
                            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#0B1E4B] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                          >
                            <Printer className="h-3.5 w-3.5 text-cyan-200" aria-hidden="true" />
                            <span>{lang === 'hi' ? 'रसीद प्रिंट करें' : 'View / Print Receipt'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-blue-900/60 dark:bg-[#081228]">
                  <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {t.notFoundTitle}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {t.notFoundDesc}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Direct Live Status Desk Helper */}
          <div className="mt-5 rounded-2xl border border-blue-200/70 bg-gradient-to-br from-blue-50/70 to-white p-4 dark:border-blue-900/60 dark:from-[#0E1E40] dark:to-[#09142B]">
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {t.statusNote}
            </p>
            <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
              <a
                href={statusWhatsAppLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#0F2557] to-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
              >
                <MessageCircle className="h-4 w-4 text-cyan-200" aria-hidden="true" />
                <span>{t.askWhatsappBtn}</span>
              </a>
              <a
                href={`tel:${BUSINESS_INFO.phonePrimary}`}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-[#1D4ED8] dark:border-blue-800 dark:bg-[#081228] dark:text-slate-100"
              >
                <Phone className="h-3.5 w-3.5 text-[#0891B2] dark:text-cyan-300" aria-hidden="true" />
                <span className="font-mono-num">{t.callHelplineBtn}</span>
              </a>
            </div>
          </div>

          {/* Saved Local Requests List */}
          <div className="mt-6 border-t border-slate-200/80 pt-4 dark:border-blue-900/60">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.recentTitle}
            </h3>
            {bookings.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{t.noRecent}</p>
            ) : (
              <ul className="mt-2.5 divide-y divide-slate-200/80 dark:divide-blue-950">
                {bookings.slice(0, 6).map((item) => (
                  <li key={item.refId} className="py-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setQuery(item.refId);
                        void performLookup(item.refId);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-1 text-left transition-colors hover:bg-blue-50/70 dark:hover:bg-[#112247]"
                    >
                      <span className="min-w-0">
                        <span className="font-mono-num block text-xs font-bold text-[#0F2557] dark:text-cyan-300">
                          {item.refId}
                        </span>
                        <span className="block truncate text-xs text-slate-700 dark:text-slate-200">
                          {lang === 'en'
                            ? item.pricingItemLabelEn || item.serviceNameEn
                            : item.pricingItemLabelHi || item.serviceNameHi}
                        </span>
                      </span>
                      <span className="shrink-0 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {ORDER_STATUS_FLOW.find((s) => s.id === item.status)?.label[lang] ||
                          item.customerName}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
