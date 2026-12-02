import React, { useEffect } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import type { Language, PublicPricingItem, ServiceItem } from '../types.ts';
import { CATEGORY_META } from '../data/services';
import { formatINR } from '../data/pricingMaster';
import { TRANSLATIONS } from '../data/translations';
import { ServiceIcon } from './ServiceIcon';

interface ServiceDetailModalProps {
  service: ServiceItem | null;
  lang: Language;
  publicPricing: PublicPricingItem[];
  onClose: () => void;
  onBookService: (service: ServiceItem) => void;
}

export const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({
  service,
  lang,
  publicPricing,
  onClose,
  onBookService,
}) => {
  const t = TRANSLATIONS[lang].detailModal;
  const discoveryT = TRANSLATIONS[lang].discovery;

  useEffect(() => {
    if (!service) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [service, onClose]);

  if (!service) return null;

  const catMeta = CATEGORY_META.find((c) => c.id === service.category);
  const approvedPriceOptions = publicPricing.filter(
    (item) => item.serviceId === service.id && item.isApproved
  );

  const availabilityText =
    service.delivery === 'both'
      ? discoveryT.centreAndDoorstep
      : service.delivery === 'doorstep'
        ? discoveryT.doorstepOnly
        : discoveryT.centreOnly;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030816]/75 p-3 backdrop-blur-sm sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200/90 bg-white shadow-[0_30px_90px_-20px_rgba(5,11,24,0.65)] dark:border-blue-900/70 dark:bg-[#0B162F]">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-6 py-4 dark:border-blue-900/60">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                catMeta
                  ? `${catMeta.accentBgClass} ${catMeta.accentBorderClass} ${catMeta.accentTextClass}`
                  : 'border-blue-200 bg-blue-50 text-[#0F2557] dark:border-blue-800 dark:bg-blue-950 dark:text-sky-300'
              }`}
            >
              <ServiceIcon name={service.icon} className="h-5 w-5" />
            </div>
            <div>
              {catMeta && (
                <p className={`text-[11px] font-semibold ${catMeta.accentTextClass}`}>
                  {catMeta.name[lang]}
                </p>
              )}
              <h2
                id="detail-modal-title"
                className="font-display text-lg font-bold text-[#0A1A40] dark:text-white"
              >
                {service.name[lang]}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {availabilityText} · {service.turnaround[lang]}
              </p>
            </div>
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

        <div className="p-6">
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            {service.shortDesc[lang]}
          </p>

          <div className="mt-4 rounded-2xl border border-blue-200/80 bg-blue-50/50 p-4 dark:border-cyan-500/20 dark:bg-[#08152E]">
            <h3 className="font-display text-xs font-bold tracking-wide text-[#0A1A40] dark:text-cyan-300">
              {lang === 'hi' ? 'स्वीकृत सेवा शुल्क' : 'Approved Service Pricing'}
            </h3>
            {approvedPriceOptions.length > 0 ? (
              <ul className="mt-2.5 space-y-2">
                {approvedPriceOptions.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-3 text-xs sm:text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0A1A40] dark:text-white">
                        {item.itemName[lang]}
                      </p>
                      {item.govtFeeApplicable && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {item.govtFee !== null
                            ? `${lang === 'hi' ? 'सरकारी शुल्क शामिल' : 'Includes Govt Fee'}: ${formatINR(item.govtFee)}`
                            : item.govtFeeNote
                              ? item.govtFeeNote[lang]
                              : lang === 'hi'
                                ? '+ सरकारी / पोर्टल शुल्क अलग से'
                                : '+ Government / Portal Fee as applicable'}
                        </p>
                      )}
                    </div>
                    <span className="font-mono-num shrink-0 font-bold text-[#1D4ED8] dark:text-cyan-300">
                      {item.pricingType === 'custom_quotation' || item.customerPrice === null
                        ? lang === 'hi'
                          ? 'कस्टम कोटेशन'
                          : 'Custom Quotation'
                        : item.pricingType === 'starting'
                          ? `${lang === 'hi' ? 'शुरुआती' : 'From'} ${formatINR(item.customerPrice)}`
                          : formatINR(item.customerPrice)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {lang === 'hi'
                  ? 'मूल्य अभी अंतिम नहीं — बुकिंग की पुष्टि से पहले हमारी टीम आपको स्पष्ट कोटेशन बताएगी।'
                  : 'Price Not Finalized — Final quotation will be confirmed by our team before booking confirmation.'}
              </p>
            )}
          </div>

          <div className="mt-4 rounded-2xl border border-slate-200/90 bg-slate-50/90 p-4 dark:border-blue-900/60 dark:bg-[#081228]">
            <h3 className="font-display text-xs font-bold tracking-wide text-[#0A1A40] dark:text-sky-300">
              {t.docsTitle}
            </h3>
            <ul className="mt-3 space-y-2.5">
              {service.documents.map((doc) => (
                <li
                  key={doc.en}
                  className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C] dark:text-amber-400"
                    aria-hidden="true"
                  />
                  <span>{doc[lang]}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {t.noteText}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-blue-900/70 dark:text-slate-200 dark:hover:bg-blue-950"
            >
              {t.closeBtn}
            </button>
            <button
              type="button"
              onClick={() => onBookService(service)}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F2557] to-[#1D4ED8] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
            >
              <span>{t.bookThisBtn}</span>
              <ArrowRight className="h-4 w-4 text-amber-300" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
