import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Banknote, Building2, Calendar, Check, CheckCircle2, Clock, Copy, FileText, Home, Info, MessageCircle, PackageCheck, Printer, SearchCheck, ShieldCheck, Smartphone, Trash2, Truck, Upload, X } from 'lucide-react';
import type { AttachedDocumentMeta, BookingPricingSnapshot, BookingRequest, CustomerProfile, FulfillmentMode, Language, PaymentMethod, PublicDeliveryRates, PublicPricingItem, ServiceCategory } from '../types.ts';
import { CATEGORY_META, SERVICES } from '../data/services';
import {
  DELIVERY_UNCONFIRMED_MESSAGE,
  FULFILLMENT_OPTIONS,
  ORDER_STATUS_FLOW,
  PAYMENT_METHODS,
  computeCustomerPrice,
  formatINR,
  getDeliveryChargeForMode,
} from '../data/pricingMaster';
import { BUSINESS_INFO, TRANSLATIONS } from '../data/translations';
import { submitBookingToServer } from '../services/apiClient';
import {
  buildWhatsAppUrl,
  generateReferenceId,
  isValidIndianPhone,
  isValidIndianPinCode,
} from '../utils/storage';

interface BookingModalProps {
  isOpen: boolean;
  lang: Language;
  initialServiceId?: string;
  initialMode?: 'centre' | 'doorstep';
  customerProfile?: CustomerProfile | null;
  publicPricing: PublicPricingItem[];
  publicDeliveryRates: PublicDeliveryRates;
  onClose: () => void;
  onSaveBooking: (booking: BookingRequest) => void;
  onSwitchToTrack: (refId: string) => void;
  onOpenReceipt: (booking: BookingRequest) => void;
}

const TIME_SLOTS = [
  { id: '09:00 AM - 12:00 PM', en: 'Morning (9:00 AM – 12:00 PM)', hi: 'सुबह (9:00 – 12:00)' },
  { id: '12:00 PM - 04:00 PM', en: 'Afternoon (12:00 PM – 4:00 PM)', hi: 'दोपहर (12:00 – 4:00)' },
  { id: '04:00 PM - 07:00 PM', en: 'Evening (4:00 PM – 7:00 PM)', hi: 'शाम (4:00 – 7:00)' },
];

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  lang,
  initialServiceId,
  initialMode = 'centre',
  customerProfile = null,
  publicPricing,
  publicDeliveryRates,
  onClose,
  onSaveBooking,
  onSwitchToTrack,
  onOpenReceipt,
}) => {
  const t = TRANSLATIONS[lang].bookingModal;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [step, setStep] = useState<number>(0);
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>('all');
  const [serviceId, setServiceId] = useState(initialServiceId || SERVICES[0].id);
  const [pricingItemId, setPricingItemId] = useState<string>('');
  const [fulfillmentMode, setFulfillmentMode] = useState<FulfillmentMode>(
    initialMode === 'doorstep' ? 'home_pickup' : 'visit_shop'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    initialMode === 'doorstep' ? 'doorstep_cash' : 'shop_cash'
  );
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [landmark, setLandmark] = useState('');
  const [preferredDate, setPreferredDate] = useState(() => getTodayIsoDate());
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[0].id);
  const [notes, setNotes] = useState('');
  const [attachedDocs, setAttachedDocs] = useState<AttachedDocumentMeta[]>([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savedBooking, setSavedBooking] = useState<BookingRequest | null>(null);
  const [copied, setCopied] = useState(false);

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'all') return SERVICES;
    return SERVICES.filter((s) => s.category === selectedCategory);
  }, [selectedCategory]);

  const selectedService = useMemo(
    () => SERVICES.find((s) => s.id === serviceId) || filteredServices[0] || SERVICES[0],
    [serviceId, filteredServices]
  );

  const servicePricingOptions = useMemo(
    () => publicPricing.filter((p) => p.serviceId === selectedService.id),
    [publicPricing, selectedService.id]
  );

  const selectedPricingItem = useMemo(
    () =>
      servicePricingOptions.find((p) => p.id === pricingItemId) || servicePricingOptions[0] || null,
    [servicePricingOptions, pricingItemId]
  );

  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      const initialSvc = SERVICES.find((s) => s.id === initialServiceId) || SERVICES[0];
      const defaultFulfillment: FulfillmentMode =
        initialMode === 'doorstep' ? 'home_pickup' : 'visit_shop';
      setStep(0);
      setSelectedCategory(initialServiceId ? initialSvc.category : 'all');
      setServiceId(initialSvc.id);
      const firstOption = publicPricing.find((p) => p.serviceId === initialSvc.id);
      setPricingItemId(firstOption?.id || initialSvc.id);
      setFulfillmentMode(defaultFulfillment);
      setPaymentMethod(defaultFulfillment === 'visit_shop' ? 'shop_cash' : 'doorstep_cash');
      if (customerProfile) {
        setCustomerName(customerProfile.name);
        setPhone(customerProfile.phone);
        setAddress(customerProfile.address || customerProfile.location);
        setPinCode(customerProfile.pinCode || '');
        setLandmark(customerProfile.landmark || '');
      }
      setPreferredDate(getTodayIsoDate());
      setPreferredTime(TIME_SLOTS[0].id);
      setNotes('');
      setAttachedDocs([]);
      setError('');
      setSubmitting(false);
      setSavedBooking(null);
      setCopied(false);
    }
    wasOpenRef.current = isOpen;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialServiceId, initialMode, customerProfile]);

  useEffect(() => {
    if (servicePricingOptions.length > 0 && !servicePricingOptions.some((p) => p.id === pricingItemId)) {
      setPricingItemId(servicePricingOptions[0].id);
    }
  }, [servicePricingOptions, pricingItemId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const deliveryCalc = getDeliveryChargeForMode(fulfillmentMode, publicDeliveryRates);
  const serviceCharge = selectedPricingItem?.isApproved ? selectedPricingItem.serviceCharge : null;
  const govtFee = selectedPricingItem?.isApproved ? selectedPricingItem.govtFee : null;
  const additionalCharges = selectedPricingItem?.isApproved
    ? selectedPricingItem.additionalCharges
    : 0;

  const estimatedTotal =
    serviceCharge !== null
      ? (computeCustomerPrice(serviceCharge, govtFee, additionalCharges) ?? 0) +
        (deliveryCalc.confirmed && deliveryCalc.charge !== null ? deliveryCalc.charge : 0)
      : null;

  const needsDoorstepAddress = fulfillmentMode !== 'visit_shop';
  const fulfillmentMeta =
    FULFILLMENT_OPTIONS.find((f) => f.id === fulfillmentMode) || FULFILLMENT_OPTIONS[0];
  const paymentMeta =
    PAYMENT_METHODS.find((m) => m.id === paymentMethod) || PAYMENT_METHODS[0];

  const handleCategoryChange = (cat: ServiceCategory) => {
    setSelectedCategory(cat);
    const matching = cat === 'all' ? SERVICES : SERVICES.filter((s) => s.category === cat);
    if (matching.length > 0 && !matching.some((s) => s.id === serviceId)) {
      setServiceId(matching[0].id);
    }
    setError('');
  };

  const handleFulfillmentChange = (nextMode: FulfillmentMode) => {
    setFulfillmentMode(nextMode);
    if (nextMode === 'visit_shop' && paymentMethod.startsWith('doorstep_')) {
      setPaymentMethod('shop_cash');
    } else if (nextMode !== 'visit_shop' && paymentMethod.startsWith('shop_')) {
      setPaymentMethod('doorstep_cash');
    }
    setError('');
  };

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const incoming: AttachedDocumentMeta[] = Array.from(files).map((f) => ({
      name: f.name,
      sizeKb: Math.max(1, Math.round(f.size / 1024)),
    }));
    setAttachedDocs((prev) => {
      const existingNames = new Set(prev.map((d) => d.name));
      const merged = [...prev];
      for (const doc of incoming) {
        if (!existingNames.has(doc.name) && merged.length < 8) {
          merged.push(doc);
        }
      }
      return merged;
    });
    e.target.value = '';
  };

  const handleRemoveFile = (name: string) => {
    setAttachedDocs((prev) => prev.filter((d) => d.name !== name));
  };

  const validateStep = (targetStep: number): boolean => {
    if (targetStep === 0 && !selectedService) {
      setError(t.validationService);
      return false;
    }
    if (targetStep === 1) {
      if (customerName.trim().length < 2) {
        setError(t.validationName);
        return false;
      }
      if (!isValidIndianPhone(phone)) {
        setError(t.validationPhone);
        return false;
      }
      if (address.trim().length < (needsDoorstepAddress ? 5 : 2)) {
        setError(
          needsDoorstepAddress
            ? lang === 'hi'
              ? 'होम पिकअप / डिलीवरी के लिए कृपया पूरा पता (घर/मोहल्ला/गाँव) दर्ज करें।'
              : 'Please enter your complete address for Home Pickup / Delivery.'
            : t.validationLocation
        );
        return false;
      }
      if (needsDoorstepAddress && !isValidIndianPinCode(pinCode)) {
        setError(
          lang === 'hi'
            ? 'कृपया सही 6 अंकों का पिन कोड दर्ज करें (जैसे 847421)।'
            : 'Please enter a valid 6-digit PIN code (e.g. 847421).'
        );
        return false;
      }
      if (needsDoorstepAddress && landmark.trim().length < 2) {
        setError(
          lang === 'hi'
            ? 'कृपया पिकअप / डिलीवरी के लिए नजदीकी लैंडमार्क दर्ज करें।'
            : 'Please enter a nearby landmark for doorstep pickup/delivery.'
        );
        return false;
      }
      if (!preferredDate) {
        setError(
          lang === 'hi' ? 'कृपया पसंदीदा तिथि चुनें।' : 'Please select your preferred date.'
        );
        return false;
      }
    }
    setError('');
    return true;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((prev) => Math.min(prev + 1, 3));
  };

  const handleBack = () => {
    setError('');
    setStep((prev) => Math.max(prev - 1, 0));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      handleNext();
      return;
    }
    if (!validateStep(0) || !validateStep(1)) return;

    setSubmitting(true);
    setError('');

    const cleanPhone = phone.replace(/\D/g, '');
    const cleanPin = pinCode.replace(/\D/g, '');

    try {
      const { booking } = await submitBookingToServer({
        serviceId: selectedService.id,
        pricingItemId: selectedPricingItem?.id || selectedService.id,
        customerName: customerName.trim(),
        phone: cleanPhone,
        location: address.trim(),
        address: address.trim(),
        pinCode: cleanPin,
        landmark: landmark.trim(),
        preferredDate,
        preferredTime,
        fulfillmentMode,
        paymentMethod,
        notes: notes.trim(),
        attachedDocs: attachedDocs.length > 0 ? attachedDocs : undefined,
      });

      onSaveBooking(booking);
      setSavedBooking(booking);
    } catch {
      // Offline / network fallback: save honestly as local_offline draft without fake server claim
      const nowIso = new Date().toISOString();
      const pricingSnapshot: BookingPricingSnapshot = {
        pricingItemId: selectedPricingItem?.id || selectedService.id,
        pricingItemLabelEn: selectedPricingItem?.itemName.en || selectedService.name.en,
        pricingItemLabelHi: selectedPricingItem?.itemName.hi || selectedService.name.hi,
        pricingType: selectedPricingItem?.pricingType || 'custom_quotation',
        priceConfirmedByAdmin: Boolean(selectedPricingItem?.isApproved),
        serviceCharge,
        govtFee,
        govtFeeApplicable: Boolean(selectedPricingItem?.govtFeeApplicable),
        govtFeeNoteEn: selectedPricingItem?.govtFeeNote?.en,
        govtFeeNoteHi: selectedPricingItem?.govtFeeNote?.hi,
        additionalCharges,
        pickupDeliveryCharge: deliveryCalc.charge,
        deliveryChargeConfirmed: deliveryCalc.confirmed,
        estimatedTotal,
      };
      const offlineBooking: BookingRequest = {
        refId: generateReferenceId(),
        serviceId: selectedService.id,
        deskId: selectedService.category,
        serviceNameEn: selectedService.name.en,
        serviceNameHi: selectedService.name.hi,
        pricingItemId: pricingSnapshot.pricingItemId,
        pricingItemLabelEn: pricingSnapshot.pricingItemLabelEn,
        pricingItemLabelHi: pricingSnapshot.pricingItemLabelHi,
        customerName: customerName.trim(),
        phone: cleanPhone,
        location: address.trim(),
        address: address.trim(),
        pinCode: cleanPin || undefined,
        landmark: landmark.trim() || undefined,
        preferredDate,
        preferredTime,
        mode: fulfillmentMode === 'visit_shop' ? 'centre' : 'doorstep',
        fulfillmentMode,
        paymentMethod,
        paymentStatus: 'pending',
        amountPaid: 0,
        pricing: pricingSnapshot,
        notes: notes.trim(),
        attachedDocs: attachedDocs.length > 0 ? attachedDocs : undefined,
        createdAt: nowIso,
        updatedAt: nowIso,
        status: 'booking_received',
        statusHistory: [
          {
            status: 'booking_received',
            timestamp: nowIso,
            updatedBy: 'Offline Device Draft',
            note: 'Saved locally while offline; confirm via WhatsApp or shop desk.',
          },
        ],
        syncSource: 'local_offline',
      };
      onSaveBooking(offlineBooking);
      setSavedBooking(offlineBooking);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyRef = async () => {
    if (!savedBooking) return;
    try {
      await navigator.clipboard.writeText(savedBooking.refId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const stepLabels =
    lang === 'hi'
      ? ['सेवा व डिलीवरी', 'पता व समय', 'दस्तावेज़ व भुगतान', 'मूल्य व पुष्टि']
      : ['Service & Pickup', 'Address & Time', 'Docs & Payment', 'Price & Confirm'];

  const whatsappUrl = savedBooking
    ? buildWhatsAppUrl(
        BUSINESS_INFO.whatsappNumber,
        lang === 'hi'
          ? `नमस्ते नेहा एंटरप्राइज, लौकहा।\nसेवा बुकिंग आईडी: ${savedBooking.refId}\nसेवा: ${savedBooking.pricingItemLabelHi || savedBooking.serviceNameHi}\nमाध्यम: ${
              (FULFILLMENT_OPTIONS.find((f) => f.id === savedBooking.fulfillmentMode)?.label.hi ??
                '')
            }\nभुगतान माध्यम: ${
              (PAYMENT_METHODS.find((m) => m.id === savedBooking.paymentMethod)?.label.hi ?? '')
            }\nअनुमानित राशि: ${
              savedBooking.pricing.estimatedTotal !== null
                ? formatINR(savedBooking.pricing.estimatedTotal)
                : 'टीम द्वारा पुष्टि'
            }\nनाम: ${savedBooking.customerName}\nमोबाइल: ${savedBooking.phone}\nपता: ${
              savedBooking.address || savedBooking.location
            }${savedBooking.pinCode ? ` (PIN: ${savedBooking.pinCode})` : ''}${
              savedBooking.landmark ? `\nलैंडमार्क: ${savedBooking.landmark}` : ''
            }${
              savedBooking.preferredDate
                ? `\nसमय: ${savedBooking.preferredDate} ${savedBooking.preferredTime || ''}`
                : ''
            }`
          : `Namaste Neha Enterprise, Laukaha.\nBooking ID: ${savedBooking.refId}\nService: ${
              savedBooking.pricingItemLabelEn || savedBooking.serviceNameEn
            }\nFulfillment: ${
              (FULFILLMENT_OPTIONS.find((f) => f.id === savedBooking.fulfillmentMode)?.label.en ??
                '')
            }\nPayment Method: ${
              (PAYMENT_METHODS.find((m) => m.id === savedBooking.paymentMethod)?.label.en ?? '')
            }\nEstimated Total: ${
              savedBooking.pricing.estimatedTotal !== null
                ? formatINR(savedBooking.pricing.estimatedTotal)
                : 'To be confirmed by team'
            }\nName: ${savedBooking.customerName}\nMobile: ${savedBooking.phone}\nAddress: ${
              savedBooking.address || savedBooking.location
            }${savedBooking.pinCode ? ` (PIN: ${savedBooking.pinCode})` : ''}${
              savedBooking.landmark ? `\nLandmark: ${savedBooking.landmark}` : ''
            }${
              savedBooking.preferredDate
                ? `\nPreferred Slot: ${savedBooking.preferredDate} ${savedBooking.preferredTime || ''}`
                : ''
            }`
      )
    : '#';

  const getFulfillmentIcon = (id: FulfillmentMode) => {
    if (id === 'visit_shop') return Building2;
    if (id === 'home_pickup') return Home;
    if (id === 'home_delivery') return Truck;
    return PackageCheck;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030816]/75 p-3 backdrop-blur-sm sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200/90 bg-white shadow-[0_30px_90px_-20px_rgba(5,11,24,0.65)] dark:border-blue-900/70 dark:bg-[#0B162F]">
        {/* Modal Header */}
        <div className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/95 px-5 py-4 backdrop-blur-md sm:px-6 dark:border-blue-900/60 dark:bg-[#0B162F]/95">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                id="booking-modal-title"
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

          {!savedBooking && (
            <nav aria-label="Booking progress" className="mt-4">
              <ol className="grid grid-cols-4 gap-2">
                {stepLabels.map((label, idx) => {
                  const isDone = idx < step;
                  const isCurrent = idx === step;
                  return (
                    <li key={label} className="flex flex-col gap-1.5">
                      <div
                        className={`h-1.5 w-full rounded-full transition-colors ${
                          isDone
                            ? 'bg-emerald-500'
                            : isCurrent
                              ? 'bg-gradient-to-r from-[#1D4ED8] to-[#06B6D4]'
                              : 'bg-slate-200 dark:bg-blue-950'
                        }`}
                      />
                      <span
                        className={`truncate text-[11px] font-semibold ${
                          isCurrent
                            ? 'text-[#0F2557] dark:text-cyan-300'
                            : isDone
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        <span className="font-mono-num mr-1">0{idx + 1}.</span>
                        {label}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}
        </div>

        <div className="p-5 sm:p-6">
          {savedBooking ? (
            <div>
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-bold text-[#0A1A40] dark:text-white">
                    {lang === 'hi' ? 'बुकिंग सफलतापूर्वक दर्ज हुई' : 'Booking Confirmed & Logged'}
                  </h3>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'en'
                      ? savedBooking.pricingItemLabelEn || savedBooking.serviceNameEn
                      : savedBooking.pricingItemLabelHi || savedBooking.serviceNameHi}
                  </p>
                </div>
              </div>

              {/* Unique Booking ID Card */}
              <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-cyan-200/80 bg-gradient-to-r from-blue-50/90 to-cyan-50/50 p-4 dark:border-cyan-500/30 dark:from-[#0E1E40] dark:to-[#09142B]">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {lang === 'hi' ? 'यूनिक बुकिंग आईडी (Booking ID)' : 'Unique Booking ID'}
                  </p>
                  <p className="font-mono-num mt-0.5 text-xl font-bold tracking-tight text-[#0A1A40] dark:text-cyan-300">
                    {savedBooking.refId}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyRef}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-blue-800 dark:bg-[#0B162F] dark:text-slate-200 dark:hover:border-cyan-400"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copied ? t.copied : t.copyRef}</span>
                </button>
              </div>

              {/* 8-Stage Lifecycle Snapshot */}
              <div className="mt-4 rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 dark:border-blue-900/60 dark:bg-[#081228]">
                <p className="text-xs font-semibold text-[#0A1A40] dark:text-cyan-300">
                  {lang === 'hi' ? 'ऑर्डर ट्रैकिंग चरण (8 चरण)' : 'Order Tracking Stages'}
                </p>
                <ol className="mt-3 grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
                  {ORDER_STATUS_FLOW.map((stage, idx) => {
                    const isCurrent = stage.id === savedBooking.status;
                    return (
                      <li
                        key={stage.id}
                        className={`rounded-xl border px-2.5 py-2 ${
                          isCurrent
                            ? 'border-emerald-400 bg-emerald-50/80 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-950/40 dark:text-emerald-200'
                            : 'border-slate-200/80 bg-white/80 text-slate-500 dark:border-blue-900/50 dark:bg-[#0B162F] dark:text-slate-400'
                        }`}
                      >
                        <span className="font-mono-num block text-[10px] font-bold">
                          0{idx + 1}
                        </span>
                        <span className="font-semibold leading-snug">{stage.label[lang]}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {savedBooking.syncSource === 'local_offline' && (
                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-700/40 dark:bg-amber-950/35 dark:text-amber-200">
                  {lang === 'hi'
                    ? 'ऑफ़लाइन मोड: यह बुकिंग इस डिवाइस पर सहेजी गई है। कृपया ऑनलाइन आने पर WhatsApp से कन्फर्म करें।'
                    : 'Offline mode: saved locally on your device. Please confirm via WhatsApp once back online.'}
                </div>
              )}

              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onOpenReceipt(savedBooking)}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-4 py-3 text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-95"
                >
                  <Printer className="h-4 w-4 text-cyan-200" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'रसीद देखें / प्रिंट करें' : 'View & Print Receipt'}</span>
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{t.whatsappConfirm}</span>
                </a>
              </div>

              <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => onSwitchToTrack(savedBooking.refId)}
                  className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-100"
                >
                  <SearchCheck className="h-4 w-4 text-[#0891B2]" aria-hidden="true" />
                  <span>{t.trackThisBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-xl px-5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  {t.closeBtn}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              {error && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
                >
                  {error}
                </div>
              )}

              {/* STEP 1: Service, Option & 4 Fulfillment Modes */}
              {step === 0 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-category"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        {t.selectCategory}
                      </label>
                      <select
                        id="booking-category"
                        value={selectedCategory}
                        onChange={(e) => handleCategoryChange(e.target.value as ServiceCategory)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#2563EB] dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-100 dark:focus:border-cyan-400"
                      >
                        <option value="all">{t.allCategoriesOption}</option>
                        {CATEGORY_META.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name[lang]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="booking-service"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        {t.selectService}
                      </label>
                      <select
                        id="booking-service"
                        value={selectedService.id}
                        onChange={(e) => setServiceId(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#2563EB] dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-100 dark:focus:border-cyan-400"
                      >
                        {filteredServices.map((svc) => (
                          <option key={svc.id} value={svc.id}>
                            {svc.name[lang]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Sub-option selector for multi-option services (Printing / Passport Photos) */}
                  {servicePricingOptions.length > 1 && (
                    <div>
                      <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {lang === 'hi' ? 'सेवा विकल्प चुनें' : 'Select Service Option'}
                      </span>
                      <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {servicePricingOptions.map((opt) => {
                          const active = selectedPricingItem?.id === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setPricingItemId(opt.id)}
                              className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-all ${
                                active
                                  ? 'border-[#1D4ED8] bg-blue-50/80 ring-1 ring-[#1D4ED8]/20 dark:border-cyan-400 dark:bg-cyan-500/12'
                                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-blue-900/70 dark:bg-[#081228]'
                              }`}
                            >
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {opt.itemName[lang]}
                                {opt.unitLabel && (
                                  <span className="block text-[10px] font-normal text-slate-500 dark:text-slate-400">
                                    {opt.unitLabel[lang]}
                                  </span>
                                )}
                              </span>
                              <span className="font-mono-num shrink-0 text-[11px] font-bold text-[#0891B2] dark:text-cyan-300">
                                {opt.isApproved && opt.serviceCharge !== null
                                  ? formatINR(opt.serviceCharge)
                                  : lang === 'hi'
                                    ? 'पुष्टि लंबित'
                                    : 'Confirmed by team'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Approved Price / Price Not Finalized Status Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-cyan-200/80 bg-cyan-50/60 px-4 py-3 text-xs dark:border-cyan-500/25 dark:bg-cyan-950/25">
                    <div>
                      <span className="font-semibold text-[#0B3B6B] dark:text-cyan-200">
                        {lang === 'hi' ? 'सेवा शुल्क स्थिति:' : 'Service Charge Status:'}
                      </span>{' '}
                      {selectedPricingItem?.isApproved && selectedPricingItem.serviceCharge !== null ? (
                        <span className="font-mono-num font-bold text-[#050C24] dark:text-white">
                          {selectedPricingItem.pricingType === 'starting'
                            ? `${lang === 'hi' ? 'शुरुआती' : 'Starting'} ${formatINR(selectedPricingItem.serviceCharge)}`
                            : formatINR(selectedPricingItem.serviceCharge)}
                          {selectedPricingItem.govtFeeApplicable
                            ? lang === 'hi'
                              ? ' + सरकारी शुल्क (यदि लागू हो)'
                              : ' + Govt Fee (if applicable)'
                            : ''}
                        </span>
                      ) : (
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {lang === 'hi'
                            ? 'मूल्य अभी तय नहीं — बुकिंग से पहले हमारी टीम द्वारा पुष्टि की जाएगी।'
                            : 'Price Not Finalized — Quotation will be confirmed by our team.'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 4 Doorstep Pickup & Delivery Options */}
                  <div>
                    <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'hi'
                        ? 'सेवा एवं डोरस्टेप विकल्प चुनें'
                        : 'Select Visit, Pickup or Delivery Option'}
                    </span>
                    <div className="mt-1.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {FULFILLMENT_OPTIONS.map((opt) => {
                        const Icon = getFulfillmentIcon(opt.id);
                        const active = fulfillmentMode === opt.id;
                        const optCharge = getDeliveryChargeForMode(opt.id, publicDeliveryRates);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleFulfillmentChange(opt.id)}
                            className={`flex cursor-pointer items-start gap-2.5 rounded-2xl border p-3 text-left transition-all ${
                              active
                                ? 'border-[#1D4ED8] bg-blue-50/75 ring-1 ring-[#1D4ED8]/20 dark:border-cyan-400 dark:bg-cyan-500/12'
                                : 'border-slate-200 bg-white hover:border-slate-300 dark:border-blue-900/70 dark:bg-[#081228]'
                            }`}
                          >
                            <Icon
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                active ? 'text-[#1D4ED8] dark:text-cyan-300' : 'text-slate-400'
                              }`}
                              aria-hidden="true"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                                  {opt.label[lang]}
                                </p>
                                <span className="font-mono-num shrink-0 text-[10px] font-bold text-[#0891B2] dark:text-cyan-300">
                                  {opt.id === 'visit_shop'
                                    ? '₹0'
                                    : optCharge.confirmed && optCharge.charge !== null
                                      ? formatINR(optCharge.charge)
                                      : lang === 'hi'
                                        ? 'टीम पुष्टि'
                                        : 'TBD'}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                                {opt.desc[lang]}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {needsDoorstepAddress && !deliveryCalc.confirmed && (
                      <p className="mt-2 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                        {DELIVERY_UNCONFIRMED_MESSAGE[lang]}
                      </p>
                    )}
                  </div>

                  {/* Required Docs Preview */}
                  <div className="rounded-2xl border border-slate-200/90 bg-slate-50/90 p-3.5 dark:border-blue-900/60 dark:bg-[#081228]">
                    <p className="text-xs font-semibold text-[#0A1A40] dark:text-cyan-300">
                      {t.requiredDocsPreview}
                    </p>
                    <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {selectedService.documents.map((doc) => (
                        <li
                          key={doc.en}
                          className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0891B2] dark:text-cyan-400"
                            aria-hidden="true"
                          />
                          <span>{doc[lang]}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* STEP 2: Customer, Complete Address, PIN, Landmark & Preferred Date/Time */}
              {step === 1 && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        {t.nameLabel} *
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        required
                        maxLength={80}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder={t.namePlaceholder}
                        className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        {t.phoneLabel} *
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        inputMode="numeric"
                        required
                        maxLength={14}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={t.phonePlaceholder}
                        className="font-mono-num mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-address"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {lang === 'hi'
                        ? 'पूरा पता (घर / वार्ड / गाँव / मोहल्ला)'
                        : 'Complete Address (House / Ward / Village / Area)'}{' '}
                      *
                    </label>
                    <input
                      id="booking-address"
                      type="text"
                      required
                      maxLength={240}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={
                        lang === 'hi'
                          ? 'जैसे: वार्ड 04, मेन रोड, लौकहा बाजार, मधुबनी'
                          : 'e.g. Ward 04, Main Road, Laukaha Bazar, Madhubani'
                      }
                      className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-100"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-pin"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        {lang === 'hi' ? 'पिन कोड (6 अंक)' : 'PIN Code (6 digits)'}
                        {needsDoorstepAddress ? ' *' : ''}
                      </label>
                      <input
                        id="booking-pin"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={pinCode}
                        onChange={(e) => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="847421"
                        className="font-mono-num mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-landmark"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        {lang === 'hi' ? 'नजदीकी लैंडमार्क (Landmark)' : 'Nearby Landmark'}
                        {needsDoorstepAddress ? ' *' : ''}
                      </label>
                      <input
                        id="booking-landmark"
                        type="text"
                        maxLength={120}
                        value={landmark}
                        onChange={(e) => setLandmark(e.target.value)}
                        placeholder={
                          lang === 'hi' ? 'जैसे: बस स्टैंड / हाई स्कूल के पास' : 'e.g. Near Bus Stand / High School'
                        }
                        className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="booking-date"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#0891B2]" aria-hidden="true" />
                          <span>{lang === 'hi' ? 'पसंदीदा तिथि' : 'Preferred Date'} *</span>
                        </span>
                      </label>
                      <input
                        id="booking-date"
                        type="date"
                        min={getTodayIsoDate()}
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="font-mono-num mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#2563EB] dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-time"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                      >
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#0891B2]" aria-hidden="true" />
                          <span>{lang === 'hi' ? 'पसंदीदा समय' : 'Preferred Time Slot'} *</span>
                        </span>
                      </label>
                      <select
                        id="booking-time"
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                        className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#2563EB] dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-100"
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot.id} value={slot.id}>
                            {slot[lang]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-notes"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {t.notesLabel}
                    </label>
                    <textarea
                      id="booking-notes"
                      rows={2}
                      maxLength={350}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t.notesPlaceholder}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-100"
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: Payment Method (Offline Shop/Doorstep Only) + Document Checklist */}
              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'hi' ? 'भुगतान का तरीका चुनें' : 'Select Payment Method'}
                    </span>
                    <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {PAYMENT_METHODS.map((pm) => {
                        const active = paymentMethod === pm.id;
                        const Icon = pm.instrument === 'upi' ? Smartphone : Banknote;
                        return (
                          <button
                            key={pm.id}
                            type="button"
                            onClick={() => setPaymentMethod(pm.id)}
                            className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                              active
                                ? 'border-[#1D4ED8] bg-blue-50/75 ring-1 ring-[#1D4ED8]/20 dark:border-cyan-400 dark:bg-cyan-500/12'
                                : 'border-slate-200 bg-white hover:border-slate-300 dark:border-blue-900/70 dark:bg-[#081228]'
                            }`}
                          >
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                active ? 'text-[#1D4ED8] dark:text-cyan-300' : 'text-slate-400'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="text-xs font-semibold text-slate-900 dark:text-white">
                              {pm.label[lang]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                      {lang === 'hi'
                        ? 'ऑनलाइन पेमेंट गेटवे अगले चरण में जोड़ा जाएगा। अभी कोई ऑनलाइन कार्ड या अग्रिम कटौती नहीं होगी — भुगतान दुकान या डोरस्टेप पर सत्यापित किया जाएगा।'
                        : 'No online payment is charged here and no card details are collected. Payment is verified at our shop or doorstep.'}
                    </p>
                  </div>

                  {/* Document Checklist Attachment */}
                  <div className="rounded-2xl border border-dashed border-blue-300 bg-blue-50/45 p-4 text-center dark:border-blue-800 dark:bg-[#081228]">
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-cyan-500/15 dark:text-cyan-300">
                      <Upload className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h3 className="mt-2 font-display text-xs font-bold text-[#0A1A40] dark:text-white">
                      {t.uploadTitle}
                    </h3>
                    <p className="mx-auto mt-1 max-w-md text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                      {t.uploadDesc}
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleFilesSelected}
                      className="sr-only"
                      aria-label={t.uploadBtn}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-3 inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl bg-[#0F2557] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                    >
                      <FileText className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                      <span>{t.uploadBtn}</span>
                    </button>
                  </div>

                  {attachedDocs.length > 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-blue-900/60 dark:bg-[#081228]">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t.attachedFilesLabel} ({attachedDocs.length})
                      </p>
                      <ul className="mt-2 divide-y divide-slate-100 dark:divide-blue-950">
                        {attachedDocs.map((doc) => (
                          <li
                            key={doc.name}
                            className="flex items-center justify-between gap-3 py-1.5 text-xs"
                          >
                            <span className="truncate text-slate-700 dark:text-slate-200">
                              {doc.name}{' '}
                              <span className="font-mono-num text-[11px] text-slate-400">
                                ({doc.sizeKb} KB)
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveFile(doc.name)}
                              aria-label={`${t.removeFile} ${doc.name}`}
                              className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex items-start gap-2 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-3 text-[11px] leading-relaxed text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/35 dark:text-emerald-200">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <span>{t.uploadPrivacyNote}</span>
                  </div>
                </div>
              )}

              {/* STEP 4: Clear Price Breakdown & Final Confirmation */}
              {step === 3 && (
                <div className="space-y-4">
                  <h3 className="font-display text-sm font-bold text-[#0A1A40] dark:text-white">
                    {lang === 'hi'
                      ? 'पुष्टि से पहले मूल्य विवरण व बुकिंग समीक्षा'
                      : 'Price Breakdown & Order Summary Before Confirmation'}
                  </h3>

                  {/* Clear Price Breakdown Box */}
                  <div className="overflow-hidden rounded-2xl border border-cyan-200/90 bg-white dark:border-cyan-500/25 dark:bg-[#081228]">
                    <div className="border-b border-slate-200/80 bg-gradient-to-r from-[#050E26] to-[#0E316E] px-4 py-2.5 text-xs font-semibold text-white">
                      {lang === 'hi' ? 'अनुमानित शुल्क विवरण' : 'Estimated Price Breakdown'}
                    </div>
                    <dl className="divide-y divide-slate-100 text-xs dark:divide-blue-900/50">
                      <div className="flex justify-between gap-2 px-4 py-2.5">
                        <dt className="text-slate-600 dark:text-slate-400">
                          {lang === 'hi' ? 'चयनित सेवा' : 'Selected Service'}
                        </dt>
                        <dd className="text-right font-semibold text-slate-900 dark:text-white">
                          {selectedPricingItem
                            ? selectedPricingItem.itemName[lang]
                            : selectedService.name[lang]}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 px-4 py-2.5">
                        <dt className="text-slate-600 dark:text-slate-400">
                          {lang === 'hi' ? 'सेवा शुल्क (Service Charge)' : 'Service Charge'}
                        </dt>
                        <dd className="font-mono-num text-right font-semibold text-slate-900 dark:text-white">
                          {serviceCharge !== null
                            ? formatINR(serviceCharge)
                            : lang === 'hi'
                              ? 'टीम द्वारा पुष्टि'
                              : 'Price Not Finalized (Team will confirm)'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 px-4 py-2.5">
                        <dt className="text-slate-600 dark:text-slate-400">
                          {lang === 'hi' ? 'सरकारी शुल्क (Government Fee)' : 'Government Fee'}
                        </dt>
                        <dd className="font-mono-num text-right font-semibold text-slate-900 dark:text-white">
                          {govtFee !== null
                            ? formatINR(govtFee)
                            : selectedPricingItem?.govtFeeApplicable
                              ? lang === 'hi'
                                ? 'आधिकारिक पोर्टल अनुसार'
                                : 'Actual Govt / Portal Fee'
                              : lang === 'hi'
                                ? 'लागू नहीं'
                                : 'Not applicable'}
                        </dd>
                      </div>
                      {additionalCharges > 0 && (
                        <div className="flex justify-between gap-2 px-4 py-2.5">
                          <dt className="text-slate-600 dark:text-slate-400">
                            {lang === 'hi' ? 'अतिरिक्त शुल्क' : 'Additional Charges'}
                          </dt>
                          <dd className="font-mono-num text-right font-semibold text-slate-900 dark:text-white">
                            {formatINR(additionalCharges)}
                          </dd>
                        </div>
                      )}
                      <div className="flex justify-between gap-2 px-4 py-2.5">
                        <dt className="text-slate-600 dark:text-slate-400">
                          {lang === 'hi' ? 'पिकअप / डिलीवरी शुल्क' : 'Pickup / Delivery Charge'}
                          <span className="block text-[10px] text-slate-500">
                            {fulfillmentMeta.label[lang]}
                          </span>
                        </dt>
                        <dd className="text-right font-semibold text-slate-900 dark:text-white">
                          {deliveryCalc.confirmed && deliveryCalc.charge !== null ? (
                            <span className="font-mono-num">{formatINR(deliveryCalc.charge)}</span>
                          ) : (
                            <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                              {DELIVERY_UNCONFIRMED_MESSAGE[lang]}
                            </span>
                          )}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2 bg-blue-50/70 px-4 py-3 dark:bg-[#0D1E42]">
                        <dt className="font-display text-sm font-bold text-[#050C24] dark:text-white">
                          {lang === 'hi' ? 'कुल अनुमानित राशि' : 'Total Estimated Amount'}
                        </dt>
                        <dd className="font-mono-num text-right font-display text-base font-bold text-[#1D4ED8] dark:text-cyan-300">
                          {estimatedTotal !== null
                            ? `${formatINR(estimatedTotal)}${
                                !deliveryCalc.confirmed ||
                                (selectedPricingItem?.govtFeeApplicable && govtFee === null)
                                  ? '+'
                                  : ''
                              }`
                            : lang === 'hi'
                              ? 'टीम द्वारा पुष्टि'
                              : 'To be confirmed'}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Customer & Payment Summary */}
                  <dl className="divide-y divide-slate-200/80 rounded-2xl border border-slate-200 bg-slate-50/80 text-xs dark:divide-blue-900/60 dark:border-blue-900/60 dark:bg-[#081228]">
                    <div className="flex flex-wrap justify-between gap-2 px-4 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">
                        {lang === 'hi' ? 'भुगतान माध्यम' : 'Payment Method'}
                      </dt>
                      <dd className="font-semibold text-slate-900 dark:text-white">
                        {paymentMeta.label[lang]}
                      </dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 px-4 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">{t.nameLabel}</dt>
                      <dd className="font-semibold text-slate-900 dark:text-white">
                        {customerName.trim()} (
                        <span className="font-mono-num">+91 {phone.replace(/\D/g, '')}</span>)
                      </dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 px-4 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">
                        {lang === 'hi' ? 'पता व पिन कोड' : 'Address & PIN'}
                      </dt>
                      <dd className="text-right font-medium text-slate-900 dark:text-white">
                        {address.trim()}
                        {pinCode ? ` — ${pinCode}` : ''}
                        {landmark.trim() ? ` (${landmark.trim()})` : ''}
                      </dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 px-4 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">
                        {lang === 'hi' ? 'पसंदीदा समय' : 'Preferred Schedule'}
                      </dt>
                      <dd className="font-mono-num font-medium text-slate-900 dark:text-white">
                        {preferredDate} · {preferredTime}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex items-start gap-2 rounded-2xl border border-blue-200/80 bg-blue-50/70 p-3 text-[11px] leading-relaxed text-slate-700 dark:border-blue-900/70 dark:bg-[#0D1E42] dark:text-slate-300">
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-cyan-400"
                      aria-hidden="true"
                    />
                    <span>
                      {lang === 'hi'
                        ? 'पुष्टि के बाद आपको एक यूनिक बुकिंग आईडी और प्रिंटेबल रसीद मिलेगी। कोई ऑनलाइन राशि अभी नहीं काटी जाती।'
                        : 'After confirmation you will receive a unique Booking ID and printable receipt. No online payment is charged now.'}
                    </span>
                  </div>
                </div>
              )}

              {/* Navigation Footer */}
              <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-4 dark:border-blue-900/60">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-200"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>{t.backBtn}</span>
                  </button>
                ) : (
                  <span />
                )}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F2557] to-[#1D4ED8] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-95"
                  >
                    <span>{t.nextBtn}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-opacity hover:opacity-95 disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4 text-cyan-200" aria-hidden="true" />
                    <span>
                      {submitting
                        ? lang === 'hi'
                          ? 'सहेजा जा रहा है...'
                          : 'Confirming...'
                        : lang === 'hi'
                          ? 'बुकिंग कन्फर्म करें'
                          : 'Confirm Booking'}
                    </span>
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
