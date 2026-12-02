import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Compass, FileText, Layers, Search, X } from 'lucide-react';
import type { Language, PublicPricingItem, ServiceCategory, ServiceItem } from '../types.ts';
import { CATEGORY_META, SERVICES } from '../data/services';
import { formatINR } from '../data/pricingMaster';
import { TRANSLATIONS } from '../data/translations';
import { ServiceIcon } from './ServiceIcon';

interface ServiceDiscoverySectionProps {
  lang: Language;
  activeCategory: ServiceCategory;
  publicPricing: PublicPricingItem[];
  onSelectCategory: (category: ServiceCategory) => void;
  onBookService: (service: ServiceItem) => void;
  onViewDetails: (service: ServiceItem) => void;
}

const QUICK_SEARCH_TERMS = {
  en: ['PAN Card', 'RTPS', 'Dakhil Kharij', 'Videography', 'Event Management', 'Computer Repair'],
  hi: ['पैन कार्ड', 'RTPS', 'दाखिल खारिज', 'वीडियोग्राफी', 'इवेंट मैनेजमेंट', 'कंप्यूटर रिपेयर'],
};

export const ServiceDiscoverySection: React.FC<ServiceDiscoverySectionProps> = ({
  lang,
  activeCategory,
  publicPricing,
  onSelectCategory,
  onBookService,
  onViewDetails,
}) => {
  const [query, setQuery] = useState('');
  const [isTransitioning, setIsTransitioning] = useState(false);

  const t = TRANSLATIONS[lang].discovery;

  useEffect(() => {
    setIsTransitioning(true);
    const timer = window.setTimeout(() => setIsTransitioning(false), 140);
    return () => window.clearTimeout(timer);
  }, [activeCategory]);

  const activeMeta = useMemo(
    () => CATEGORY_META.find((c) => c.id === activeCategory) || null,
    [activeCategory]
  );

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SERVICES.filter((service) => {
      const matchesCat = activeCategory === 'all' || service.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        service.name.en.toLowerCase().includes(q) ||
        service.name.hi.toLowerCase().includes(q) ||
        service.shortDesc.en.toLowerCase().includes(q) ||
        service.shortDesc.hi.toLowerCase().includes(q) ||
        service.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [query, activeCategory]);

  const countByCategory = useMemo(() => {
    const map: Record<string, number> = { all: SERVICES.length };
    for (const svc of SERVICES) {
      map[svc.category] = (map[svc.category] || 0) + 1;
    }
    return map;
  }, []);

  const approvedPricingByService = useMemo(() => {
    const map = new Map<string, PublicPricingItem[]>();
    for (const item of publicPricing) {
      if (!item.isApproved) continue;
      const list = map.get(item.serviceId) || [];
      list.push(item);
      map.set(item.serviceId, list);
    }
    return map;
  }, [publicPricing]);

  const getApprovedPriceLabel = (serviceId: string): { approved: boolean; text: string } => {
    const approvedItems = approvedPricingByService.get(serviceId) || [];
    const priced = approvedItems.filter(
      (i) => i.customerPrice !== null && i.pricingType !== 'custom_quotation'
    );
    if (approvedItems.length === 0) {
      return {
        approved: false,
        text:
          lang === 'hi'
            ? 'मूल्य अभी अंतिम नहीं · बुकिंग पर पुष्टि'
            : 'Price Not Finalized · Confirmed on booking',
      };
    }
    if (priced.length === 0) {
      return {
        approved: true,
        text: lang === 'hi' ? 'कस्टम कोटेशन' : 'Custom Quotation',
      };
    }
    if (priced.length === 1) {
      const single = priced[0];
      const amount = single.customerPrice as number;
      const base =
        single.pricingType === 'starting'
          ? `${lang === 'hi' ? 'शुरुआती' : 'From'} ${formatINR(amount)}`
          : formatINR(amount);
      const govtSuffix =
        single.govtFeeApplicable && single.govtFee === null
          ? lang === 'hi'
            ? ' + सरकारी शुल्क'
            : ' + Govt Fee'
          : '';
      return { approved: true, text: `${base}${govtSuffix}` };
    }
    const amounts = priced.map((p) => p.customerPrice as number);
    const min = Math.min(...amounts);
    const max = Math.max(...amounts);
    return {
      approved: true,
      text:
        min === max
          ? formatINR(min)
          : `${lang === 'hi' ? 'शुरुआती' : 'From'} ${formatINR(min)} – ${formatINR(max)}`,
    };
  };

  const getDeliveryText = (mode: ServiceItem['delivery']) => {
    if (mode === 'both') return t.centreAndDoorstep;
    if (mode === 'doorstep') return t.doorstepOnly;
    return t.centreOnly;
  };

  return (
    <section
      id="all-services"
      className="relative border-b border-slate-200/80 bg-[#F4F8FF] py-16 sm:py-22 dark:border-cyan-500/15 dark:bg-[#040A1A]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header & Glass Command Search Console */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#0891B2] sm:text-sm dark:text-cyan-300">
              {t.kicker}
            </p>
            <h2
              className="mt-2 font-display text-2xl font-bold tracking-tight text-[#050C24] sm:text-3xl lg:text-4xl dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              {t.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              {t.subtitle}
            </p>
          </div>

          <div className="w-full lg:max-w-md">
            <label htmlFor="smart-service-search" className="sr-only">
              {t.searchPlaceholder}
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#0891B2] dark:text-cyan-300"
                aria-hidden="true"
              />
              <input
                id="smart-service-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="h-13 w-full rounded-2xl border border-slate-200/90 bg-white pr-11 pl-12 text-sm text-slate-900 shadow-[0_14px_34px_-22px_rgba(5,12,36,0.28)] placeholder:text-slate-500 focus:border-[#0891B2] dark:border-cyan-500/20 dark:bg-[#0A1530] dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-cyan-400"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.clearSearch}
                  className="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-cyan-500/15 dark:hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
              <span className="text-slate-500 dark:text-slate-400">{t.quickSearchLabel}</span>
              {QUICK_SEARCH_TERMS[lang].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    onSelectCategory('all');
                    setQuery(term);
                  }}
                  className="cursor-pointer font-medium text-[#1D4ED8] underline-offset-4 hover:text-[#0891B2] hover:underline dark:text-cyan-300 dark:hover:text-white"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Horizontal Category Selector */}
        <div
          role="tablist"
          aria-label="Service domains mobile"
          className="no-scrollbar mt-8 flex items-center gap-2 overflow-x-auto pb-2 lg:hidden"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeCategory === 'all'}
            onClick={() => onSelectCategory('all')}
            className={`min-h-[44px] shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              activeCategory === 'all'
                ? 'bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] text-white shadow-md'
                : 'border border-slate-200 bg-white text-slate-700 dark:border-cyan-500/20 dark:bg-[#0A1530] dark:text-slate-200'
            }`}
          >
            {t.allCategoriesLabel} ({countByCategory.all})
          </button>
          {CATEGORY_META.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectCategory(cat.id)}
                className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] text-white shadow-md'
                    : 'border border-slate-200 bg-white text-slate-700 dark:border-cyan-500/20 dark:bg-[#0A1530] dark:text-slate-200'
                }`}
              >
                <ServiceIcon name={cat.icon} className="h-3.5 w-3.5" />
                <span>{cat.name[lang]}</span>
              </button>
            );
          })}
        </div>

        {/* Desktop Split-Pane Explorer + Interactive Card Grid */}
        <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left Sticky Glass Domain Rail */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-22 overflow-hidden rounded-3xl border border-slate-200/90 bg-white/90 p-2.5 shadow-[0_20px_50px_-30px_rgba(5,12,36,0.22)] backdrop-blur-xl dark:border-cyan-500/15 dark:bg-[#09142E]/90">
              <div role="tablist" aria-label="Service domains" className="space-y-1">
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeCategory === 'all'}
                  onClick={() => onSelectCategory('all')}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-left transition-all duration-150 ${
                    activeCategory === 'all'
                      ? 'bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-cyan-50/70 dark:text-slate-200 dark:hover:bg-cyan-500/10'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                        activeCategory === 'all'
                          ? 'bg-white/15 text-cyan-200'
                          : 'bg-blue-50 text-[#1D4ED8] dark:bg-[#11254E] dark:text-cyan-300'
                      }`}
                    >
                      <Layers className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="truncate font-display text-xs font-semibold xl:text-sm">
                      {t.allCategoriesLabel}
                    </span>
                  </span>
                  <span
                    className={`font-mono-num shrink-0 text-xs font-semibold ${
                      activeCategory === 'all' ? 'text-cyan-200' : 'text-slate-400'
                    }`}
                  >
                    {countByCategory.all}
                  </span>
                </button>

                {CATEGORY_META.map((cat) => {
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => onSelectCategory(cat.id)}
                      className={`group flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-left transition-all duration-150 ${
                        active
                          ? 'bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] text-white shadow-sm'
                          : 'text-slate-700 hover:bg-cyan-50/70 dark:text-slate-200 dark:hover:bg-cyan-500/10'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105 ${
                            active
                              ? 'bg-white/18 text-cyan-200'
                              : 'bg-blue-50/80 text-[#1D4ED8] dark:bg-[#11254E] dark:text-cyan-300'
                          }`}
                        >
                          <ServiceIcon name={cat.icon} className="h-4 w-4" />
                        </span>
                        <span className="truncate font-display text-xs font-semibold xl:text-sm">
                          {cat.name[lang]}
                        </span>
                      </span>
                      <span
                        className={`font-mono-num shrink-0 text-xs font-semibold ${
                          active ? 'text-cyan-200' : 'text-slate-400'
                        }`}
                      >
                        {countByCategory[cat.id] || 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Right Dynamic Domain Stage + Interactive Cards */}
          <div className="lg:col-span-9">
            {/* Futuristic Domain Header Banner */}
            <div className="relative overflow-hidden rounded-3xl border border-cyan-400/25 bg-gradient-to-r from-[#050E26] via-[#0B2256] to-[#0E4B7A] p-6 text-white shadow-[0_24px_60px_-28px_rgba(5,12,36,0.55)] sm:p-7">
              <div
                aria-hidden="true"
                className="bg-tech-grid pointer-events-none absolute inset-0 opacity-30"
              />
              <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/30 bg-cyan-400/15 text-cyan-200 backdrop-blur-md">
                    {activeMeta ? (
                      <ServiceIcon name={activeMeta.icon} className="h-6 w-6" />
                    ) : (
                      <Compass className="h-6 w-6" aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                      {activeMeta ? activeMeta.name[lang] : t.allCategoriesLabel}
                    </h3>
                    <p className="mt-1 max-w-2xl text-xs leading-relaxed text-blue-100/90 sm:text-sm">
                      {activeMeta
                        ? activeMeta.tagline[lang]
                        : lang === 'en'
                          ? 'Unified access across Government, Education, Taxation, Land Revenue, Printing, Business, Computer IT, Banking & Media/Events services.'
                          : 'सरकारी, शिक्षा, पैन-टैक्स, भूमि-राजस्व, प्रिंटिंग, व्यवसाय, कंप्यूटर IT, बैंकिंग और वीडियोग्राफी/इवेंट की सभी 50 सेवाएं एक स्थान पर।'}
                    </p>
                  </div>
                </div>
                <div className="font-mono-num shrink-0 text-xs font-semibold text-cyan-300 sm:text-right">
                  {t.showingPrefix} {filteredServices.length} {t.servicesWord}
                </div>
              </div>
            </div>

            {/* Interactive Service Cards Grid */}
            <div className="mt-5">
              {isTransitioning ? (
                <div aria-live="polite" className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {[0, 1, 2, 3].map((card) => (
                    <div
                      key={card}
                      className="rounded-3xl border border-slate-200/80 bg-white p-5 dark:border-cyan-500/15 dark:bg-[#09142E]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 animate-pulse rounded-xl bg-slate-200/80 dark:bg-blue-950/90" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 w-40 animate-pulse rounded bg-slate-200/80 dark:bg-blue-950/90" />
                          <div className="h-3 w-3/4 animate-pulse rounded bg-slate-100 dark:bg-blue-950/60" />
                        </div>
                      </div>
                    </div>
                  ))}
                  <p className="sr-only">{t.loadingText}</p>
                </div>
              ) : filteredServices.length === 0 ? (
                <div className="rounded-3xl border border-slate-200/90 bg-white p-10 text-center dark:border-cyan-500/15 dark:bg-[#09142E]">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-[#0891B2] dark:bg-cyan-500/15 dark:text-cyan-300">
                    <Search className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h4 className="mt-4 font-display text-lg font-bold text-[#050C24] dark:text-white">
                    {t.noResultsTitle}
                  </h4>
                  <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-300">
                    {t.noResultsDesc}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      onSelectCategory('all');
                    }}
                    className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#0891B2] px-5 text-sm font-semibold text-white"
                  >
                    {t.resetFilters}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {filteredServices.map((service) => {
                    const catMeta = CATEGORY_META.find((c) => c.id === service.category)!;
                    return (
                      <article
                        key={service.id}
                        className="group flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-cyan-400/70 hover:shadow-[0_20px_48px_-26px_rgba(29,78,216,0.28)] dark:border-cyan-500/15 dark:bg-[#09142E] dark:hover:border-cyan-400/50"
                      >
                        <div>
                          <div className="flex items-start gap-3.5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-blue-200/70 bg-gradient-to-br from-blue-50 to-cyan-50 text-[#1D4ED8] transition-transform duration-150 group-hover:scale-105 dark:border-cyan-400/25 dark:from-[#0E224F] dark:to-[#0A2C4A] dark:text-cyan-300">
                              <ServiceIcon name={service.icon} className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="font-display text-base font-bold leading-snug text-[#050C24] transition-colors group-hover:text-[#1D4ED8] dark:text-white dark:group-hover:text-cyan-300">
                                {service.name[lang]}
                              </h4>
                              <p className="mt-0.5 text-xs font-medium text-[#0891B2] dark:text-cyan-300/85">
                                {catMeta.name[lang]}
                              </p>
                            </div>
                          </div>

                          <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                            {service.shortDesc[lang]}
                          </p>
                        </div>

                        <div className="mt-4 border-t border-slate-100 pt-3.5 dark:border-cyan-500/10">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <p className="text-slate-500 dark:text-slate-400">
                              <span>{getDeliveryText(service.delivery)}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{service.turnaround[lang]}</span>
                            </p>
                            {(() => {
                              const priceMeta = getApprovedPriceLabel(service.id);
                              return (
                                <span
                                  className={
                                    priceMeta.approved
                                      ? 'font-mono-num font-bold text-[#0F2557] dark:text-cyan-300'
                                      : 'font-medium text-slate-500 dark:text-slate-400'
                                  }
                                >
                                  {priceMeta.text}
                                </span>
                              );
                            })()}
                          </div>

                          <div className="mt-3 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onViewDetails(service)}
                              className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0891B2] hover:text-[#0891B2] dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-slate-200 dark:hover:border-cyan-400 dark:hover:text-cyan-300"
                            >
                              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t.docsBtn}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onBookService(service)}
                              className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-4 py-2 text-xs font-semibold text-white transition-opacity duration-150 hover:opacity-95"
                            >
                              <span>{t.bookBtn}</span>
                              <ArrowRight
                                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
                            </button>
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
      </div>
    </section>
  );
};
