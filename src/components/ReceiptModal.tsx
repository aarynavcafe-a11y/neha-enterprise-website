import React, { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import type { BookingRequest, Language } from '../types.ts';
import { CATEGORY_META } from '../data/services';
import {
  DELIVERY_UNCONFIRMED_MESSAGE,
  FULFILLMENT_OPTIONS,
  ORDER_STATUS_FLOW,
  PAYMENT_METHODS,
  PAYMENT_STATUS_LABELS,
  formatINR,
} from '../data/pricingMaster';
import { BUSINESS_INFO } from '../data/translations';
import { BrandLogo } from './BrandLogo';

interface ReceiptModalProps {
  booking: BookingRequest | null;
  lang: Language;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ booking, lang, onClose }) => {
  useEffect(() => {
    if (!booking) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [booking, onClose]);

  if (!booking) return null;

  const desk = CATEGORY_META.find((c) => c.id === booking.deskId);
  const fulfillmentMeta =
    FULFILLMENT_OPTIONS.find((f) => f.id === booking.fulfillmentMode) || FULFILLMENT_OPTIONS[0];
  const paymentMethodMeta =
    PAYMENT_METHODS.find((m) => m.id === booking.paymentMethod) || PAYMENT_METHODS[0];
  const orderStageMeta =
    ORDER_STATUS_FLOW.find((s) => s.id === booking.status) || ORDER_STATUS_FLOW[0];
  const paymentStatusLabel = PAYMENT_STATUS_LABELS[booking.paymentStatus][lang];

  const pricing = booking.pricing;
  const totalAmount = pricing.estimatedTotal;
  const amountPaid = booking.amountPaid ?? 0;
  const balanceDue = totalAmount !== null ? Math.max(0, totalAmount - amountPaid) : null;

  const hasUnconfirmedParts =
    pricing.serviceCharge === null ||
    (pricing.govtFeeApplicable && pricing.govtFee === null) ||
    !pricing.deliveryChargeConfirmed;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#030816]/80 p-3 backdrop-blur-sm sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-cyan-500/20 dark:bg-[#0B162F]">
        {/* Top Non-Printable Action Bar */}
        <div className="neha-no-print sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-5 py-3.5 backdrop-blur-md dark:border-cyan-500/15 dark:bg-[#0B162F]/95">
          <div>
            <h2
              id="receipt-modal-title"
              className="font-display text-base font-bold text-[#050C24] dark:text-white"
            >
              {lang === 'hi' ? 'ग्राहक रसीद (Customer Receipt)' : 'Customer Booking Receipt'}
            </h2>
            <p className="font-mono-num text-xs text-slate-500 dark:text-cyan-200/75">
              {booking.refId}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-4 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'hi' ? 'रसीद प्रिंट करें' : 'Print Receipt'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'hi' ? 'बंद करें' : 'Close'}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-cyan-500/10"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Printable Official Receipt Sheet */}
        <div className="neha-printable-receipt bg-white p-6 text-slate-900 sm:p-8">
          {/* Header: Brand Logo & Verified Contact Details */}
          <div className="flex flex-col justify-between gap-4 border-b-2 border-[#0B1E4B] pb-5 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3.5">
              <BrandLogo size="lg" />
              <div>
                <h1 className="font-display text-xl font-bold tracking-tight text-[#050C24]">
                  {BUSINESS_INFO.fullName}
                </h1>
                <p className="text-xs font-semibold text-[#0891B2]">
                  {BUSINESS_INFO.taglineEn} · Est. 02 October 2005
                </p>
                <p className="mt-1 text-xs text-slate-600">{BUSINESS_INFO.locationEn}</p>
                <p className="font-mono-num mt-0.5 text-xs text-slate-600">
                  Helpline: {BUSINESS_INFO.phonePrimary} / {BUSINESS_INFO.phoneSecondary}
                </p>
                <p className="font-mono-num text-xs text-slate-500">
                  {BUSINESS_INFO.email} · https://nehaenterpriselkh.in
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 sm:text-right">
              <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                {lang === 'hi' ? 'बुकिंग आईडी / Booking ID' : 'Booking ID'}
              </p>
              <p className="font-mono-num mt-0.5 text-lg font-bold text-[#0B1E4B]">
                {booking.refId}
              </p>
              <p className="mt-1 text-[11px] text-slate-600">
                {new Date(booking.createdAt).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN')}
              </p>
            </div>
          </div>

          {/* Customer & Service Details Grid */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                {lang === 'hi' ? 'ग्राहक विवरण / Customer Details' : 'Customer Details'}
              </p>
              <dl className="mt-2.5 space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">{lang === 'hi' ? 'नाम' : 'Name'}</dt>
                  <dd className="text-right font-semibold text-slate-900">
                    {booking.customerName}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">{lang === 'hi' ? 'मोबाइल' : 'Mobile'}</dt>
                  <dd className="font-mono-num text-right font-semibold text-slate-900">
                    {booking.phone}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">{lang === 'hi' ? 'पता' : 'Address'}</dt>
                  <dd className="text-right font-medium text-slate-800">
                    {booking.address || booking.location}
                  </dd>
                </div>
                {booking.pinCode && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">{lang === 'hi' ? 'पिन कोड' : 'PIN Code'}</dt>
                    <dd className="font-mono-num text-right font-medium text-slate-800">
                      {booking.pinCode}
                    </dd>
                  </div>
                )}
                {booking.landmark && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">{lang === 'hi' ? 'लैंडमार्क' : 'Landmark'}</dt>
                    <dd className="text-right font-medium text-slate-800">{booking.landmark}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                {lang === 'hi' ? 'सेवा एवं डिलीवरी / Service Details' : 'Service & Fulfillment'}
              </p>
              <dl className="mt-2.5 space-y-1.5 text-xs">
                {desk && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">{lang === 'hi' ? 'सेवा डेस्क' : 'Desk'}</dt>
                    <dd className="text-right font-medium text-slate-800">{desk.name[lang]}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">{lang === 'hi' ? 'सेवा' : 'Service'}</dt>
                  <dd className="text-right font-semibold text-slate-900">
                    {lang === 'hi' ? booking.serviceNameHi : booking.serviceNameEn}
                  </dd>
                </div>
                {booking.pricingItemLabelEn &&
                  booking.pricingItemLabelEn !== booking.serviceNameEn && (
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">{lang === 'hi' ? 'विकल्प' : 'Option'}</dt>
                      <dd className="text-right font-medium text-slate-800">
                        {lang === 'hi'
                          ? booking.pricingItemLabelHi || booking.pricingItemLabelEn
                          : booking.pricingItemLabelEn}
                      </dd>
                    </div>
                  )}
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">{lang === 'hi' ? 'माध्यम' : 'Mode'}</dt>
                  <dd className="text-right font-semibold text-[#0B1E4B]">
                    {fulfillmentMeta.label[lang]}
                  </dd>
                </div>
                {(booking.preferredDate || booking.preferredTime) && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">{lang === 'hi' ? 'समय' : 'Schedule'}</dt>
                    <dd className="text-right font-medium text-slate-800">
                      {[booking.preferredDate, booking.preferredTime].filter(Boolean).join(' · ')}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">{lang === 'hi' ? 'ऑर्डर स्थिति' : 'Order Status'}</dt>
                  <dd className="text-right font-semibold text-[#1D4ED8]">
                    {orderStageMeta.label[lang]}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Itemized Price & Payment Breakdown Table */}
          <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold tracking-wide text-slate-600 uppercase">
                  <th className="px-4 py-2.5">
                    {lang === 'hi' ? 'विवरण / Particulars' : 'Particulars'}
                  </th>
                  <th className="px-4 py-2.5 text-right">
                    {lang === 'hi' ? 'राशि / Amount' : 'Amount'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="px-4 py-2.5 text-slate-700">
                    {lang === 'hi' ? 'सेवा शुल्क (Service Charge)' : 'Service Charge'}
                  </td>
                  <td className="font-mono-num px-4 py-2.5 text-right font-semibold text-slate-900">
                    {pricing.serviceCharge !== null
                      ? formatINR(pricing.serviceCharge)
                      : lang === 'hi'
                        ? 'पुष्टि लंबित'
                        : 'To be confirmed'}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-slate-700">
                    {lang === 'hi' ? 'सरकारी शुल्क (Government Fee)' : 'Government Fee'}
                    {pricing.govtFeeNoteEn && (
                      <span className="block text-[11px] text-slate-500">
                        {lang === 'hi'
                          ? pricing.govtFeeNoteHi || pricing.govtFeeNoteEn
                          : pricing.govtFeeNoteEn}
                      </span>
                    )}
                  </td>
                  <td className="font-mono-num px-4 py-2.5 text-right font-semibold text-slate-900">
                    {pricing.govtFee !== null
                      ? formatINR(pricing.govtFee)
                      : pricing.govtFeeApplicable
                        ? lang === 'hi'
                          ? 'वास्तविक पोर्टल अनुसार'
                          : 'As per govt portal'
                        : lang === 'hi'
                          ? 'लागू नहीं'
                          : 'Not applicable'}
                  </td>
                </tr>
                {pricing.additionalCharges > 0 && (
                  <tr>
                    <td className="px-4 py-2.5 text-slate-700">
                      {lang === 'hi' ? 'अतिरिक्त शुल्क (Additional Charges)' : 'Additional Charges'}
                    </td>
                    <td className="font-mono-num px-4 py-2.5 text-right font-semibold text-slate-900">
                      {formatINR(pricing.additionalCharges)}
                    </td>
                  </tr>
                )}
                <tr>
                  <td className="px-4 py-2.5 text-slate-700">
                    {lang === 'hi' ? 'पिकअप / डिलीवरी शुल्क' : 'Pickup / Delivery Charge'}
                    {!pricing.deliveryChargeConfirmed && (
                      <span className="block text-[11px] text-amber-700">
                        {DELIVERY_UNCONFIRMED_MESSAGE[lang]}
                      </span>
                    )}
                  </td>
                  <td className="font-mono-num px-4 py-2.5 text-right font-semibold text-slate-900">
                    {pricing.pickupDeliveryCharge !== null
                      ? formatINR(pricing.pickupDeliveryCharge)
                      : lang === 'hi'
                        ? 'पुष्टि लंबित'
                        : 'To be confirmed'}
                  </td>
                </tr>
              </tbody>
              <tfoot className="border-t-2 border-slate-200 bg-slate-50">
                <tr>
                  <td className="px-4 py-3 font-display text-sm font-bold text-[#050C24]">
                    {lang === 'hi' ? 'कुल राशि (Total Amount)' : 'Total Amount'}
                    {hasUnconfirmedParts && (
                      <span className="block text-[11px] font-normal text-slate-500">
                        {lang === 'hi'
                          ? '* अंतिम पुष्टि न हुए शुल्क अलग से जोड़े जाएंगे'
                          : '* Unconfirmed fees/charges will be confirmed before final billing'}
                      </span>
                    )}
                  </td>
                  <td className="font-mono-num px-4 py-3 text-right font-display text-base font-bold text-[#0B1E4B]">
                    {totalAmount !== null
                      ? `${formatINR(totalAmount)}${hasUnconfirmedParts ? '+' : ''}`
                      : lang === 'hi'
                        ? 'टीम द्वारा पुष्टि'
                        : 'To be confirmed'}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2 text-xs font-medium text-slate-600">
                    {lang === 'hi' ? 'भुगतान की गई राशि (Amount Paid)' : 'Amount Paid'}
                  </td>
                  <td className="font-mono-num px-4 py-2 text-right text-xs font-bold text-emerald-700">
                    {formatINR(amountPaid)}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2 text-xs font-medium text-slate-600">
                    {lang === 'hi' ? 'शेष राशि (Balance Due)' : 'Balance Due'}
                  </td>
                  <td className="font-mono-num px-4 py-2 text-right text-xs font-bold text-slate-900">
                    {balanceDue !== null
                      ? formatINR(balanceDue)
                      : lang === 'hi'
                        ? 'कुल पुष्टि के बाद'
                        : 'Pending total confirmation'}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Payment Method & Verification Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs">
            <div>
              <span className="text-slate-500">
                {lang === 'hi' ? 'भुगतान माध्यम:' : 'Payment Method:'}{' '}
              </span>
              <strong className="text-slate-900">{paymentMethodMeta.label[lang]}</strong>
            </div>
            <div>
              <span className="text-slate-500">
                {lang === 'hi' ? 'भुगतान स्थिति:' : 'Payment Status:'}{' '}
              </span>
              <strong
                className={
                  booking.paymentStatus === 'paid'
                    ? 'text-emerald-700'
                    : booking.paymentStatus === 'partially_paid'
                      ? 'text-amber-700'
                      : booking.paymentStatus === 'refunded'
                        ? 'text-slate-600'
                        : 'text-[#C2410C]'
                }
              >
                {paymentStatusLabel}
              </strong>
            </div>
          </div>

          {/* Footer Disclaimer */}
          <div className="mt-6 flex flex-col justify-between gap-3 border-t border-slate-200 pt-4 text-[11px] text-slate-500 sm:flex-row sm:items-end">
            <p className="max-w-md leading-relaxed">
              {lang === 'hi'
                ? 'यह NEHA ENTERPRISE, लौकहा द्वारा जारी सेवा बुकिंग रसीद है। सरकारी शुल्क और सेवा की अंतिम समय-सीमा संबंधित आधिकारिक पोर्टल के अनुसार लागू होती है।'
                : 'Service booking receipt issued by NEHA ENTERPRISE, Laukaha. Government fees and processing timelines remain subject to respective official portals.'}
            </p>
            <div className="shrink-0 text-right">
              <p className="font-semibold text-slate-700">Chandan Kumar Sinha</p>
              <p>Founder &amp; Proprietor · NEHA ENTERPRISE</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
