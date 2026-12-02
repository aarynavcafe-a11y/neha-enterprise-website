import React from 'react';
import { Award, Calendar, MapPin, ShieldCheck, UserCheck } from 'lucide-react';
import type { Language } from '../types.ts';
import { BUSINESS_INFO, TRANSLATIONS } from '../data/translations';

interface TrustTimelineSectionProps {
  lang: Language;
}

const NODE_ICONS = [Calendar, Award, MapPin];

export const TrustTimelineSection: React.FC<TrustTimelineSectionProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang].timeline;

  return (
    <section
      id="journey"
      className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-white via-[#F5F9FF] to-white py-16 sm:py-22 dark:border-blue-950/80 dark:from-[#071024] dark:via-[#0A1632] dark:to-[#050B18]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Heritage Header */}
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wide text-[#0891B2] sm:text-sm dark:text-cyan-300">
            {t.kicker}
          </p>
          <h2
            className="mt-2 font-display text-2xl font-bold tracking-tight text-[#050C24] sm:text-3xl lg:text-4xl dark:text-white"
            style={{ textWrap: 'balance' }}
          >
            {t.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            {t.subtitle}
          </p>
        </div>

        {/* Verified Heritage Fact Strip */}
        <div className="mt-8 grid grid-cols-1 divide-y divide-slate-200/90 overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 shadow-[0_18px_45px_-28px_rgba(5,12,36,0.22)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x dark:divide-cyan-500/15 dark:border-cyan-500/15 dark:bg-[#0A1530]/95">
          <div className="p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Calendar className="h-4 w-4 text-[#0891B2] dark:text-cyan-300" aria-hidden="true" />
              <span>{t.establishedLabel}</span>
            </div>
            <p className="font-mono-num mt-2 font-display text-base font-bold text-[#050C24] dark:text-white">
              {lang === 'en' ? BUSINESS_INFO.establishedDateEn : BUSINESS_INFO.establishedDateHi}
            </p>
          </div>

          <div className="border-slate-200/90 p-5 sm:border-l lg:border-l-0 dark:border-cyan-500/15">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <UserCheck className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-300" aria-hidden="true" />
              <span>{t.founderLabel}</span>
            </div>
            <p className="mt-2 font-display text-base font-bold text-[#050C24] dark:text-white">
              {t.founderValue}
            </p>
          </div>

          <div className="border-slate-200/90 p-5 sm:border-t lg:border-t-0 dark:border-cyan-500/15">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-300" aria-hidden="true" />
              <span>{t.experienceLabel}</span>
            </div>
            <p className="font-mono-num mt-2 font-display text-base font-bold text-[#050C24] dark:text-white">
              {t.experienceValue}
            </p>
          </div>

          <div className="border-slate-200/90 p-5 sm:border-t sm:border-l lg:border-t-0 lg:border-l-0 dark:border-cyan-500/15">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <MapPin className="h-4 w-4 text-[#0891B2] dark:text-cyan-300" aria-hidden="true" />
              <span>{t.locationLabel}</span>
            </div>
            <p className="mt-2 font-display text-sm font-bold text-[#050C24] sm:text-base dark:text-white">
              {lang === 'en' ? 'Laukaha, Madhubani, Bihar' : 'लौकहा, मधुबनी, बिहार'}
            </p>
          </div>
        </div>

        {/* Authentic 3-Anchor Verified Journey Timeline */}
        <div className="relative mt-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-6 right-12 left-12 hidden h-0.5 bg-gradient-to-r from-[#0B1E4B] via-[#2563EB] to-[#22D3EE] lg:block"
          />

          <ol className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {t.milestones.map((item, idx) => {
              const Icon = NODE_ICONS[idx] || ShieldCheck;
              return (
                <li key={item.marker} className="relative flex flex-col">
                  <div className="relative z-10 mb-4 flex items-center gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/35 bg-gradient-to-br from-[#050E26] via-[#102B66] to-[#0891B2] text-cyan-200 shadow-md">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="font-mono-num block text-xs font-bold tracking-wide text-[#0891B2] dark:text-cyan-300">
                        {item.marker}
                      </span>
                      <span className="font-mono-num text-[11px] font-medium text-slate-400 dark:text-slate-500">
                        0{idx + 1} / 03
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-[0_18px_45px_-28px_rgba(5,12,36,0.2)] transition-transform duration-150 hover:-translate-y-1 dark:border-cyan-500/15 dark:bg-[#0A1530]/95">
                    <h3 className="font-display text-lg font-bold leading-snug text-[#050C24] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.desc}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
};
