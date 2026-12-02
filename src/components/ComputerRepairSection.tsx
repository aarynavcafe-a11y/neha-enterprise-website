import React from 'react';
import { ArrowRight, CheckCircle2, Phone, Wrench } from 'lucide-react';
import type { Language } from '../types.ts';
import { BUSINESS_INFO, TRANSLATIONS } from '../data/translations';
import { SafeImage } from './SafeImage';

interface ComputerRepairSectionProps {
  lang: Language;
  onBookDoorstepRepair: () => void;
}

export const ComputerRepairSection: React.FC<ComputerRepairSectionProps> = ({
  lang,
  onBookDoorstepRepair,
}) => {
  const t = TRANSLATIONS[lang].computer;

  return (
    <section className="relative border-b border-slate-200/80 bg-white py-16 sm:py-22 dark:border-blue-950/80 dark:bg-[#050B18]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Content */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-semibold tracking-wide text-[#0891B2] sm:text-sm dark:text-cyan-300">
              {t.kicker}
            </p>
            <h2
              className="mt-2 font-display text-2xl font-bold tracking-tight text-[#050C24] sm:text-3xl lg:text-4xl dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              {t.title}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              {t.subtitle}
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {t.highlights.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200/90 bg-[#F4F8FF] p-4 transition-colors hover:border-cyan-400/60 dark:border-cyan-500/15 dark:bg-[#0A1530]"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#0891B2] dark:text-cyan-300"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#050C24] dark:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onBookDoorstepRepair}
                className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-transform duration-150 hover:-translate-y-0.5"
              >
                <Wrench className="h-4 w-4 text-cyan-200" aria-hidden="true" />
                <span>{t.ctaDoorstep}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <a
                href={`tel:${BUSINESS_INFO.phonePrimary}`}
                className="inline-flex min-h-[46px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-[#050C24] transition-colors hover:border-[#0891B2] hover:text-[#0891B2] dark:border-cyan-500/20 dark:bg-[#0A1530] dark:text-slate-100 dark:hover:border-cyan-300"
              >
                <Phone className="h-4 w-4 text-[#0891B2] dark:text-cyan-300" aria-hidden="true" />
                <span className="font-mono-num">{t.ctaCall}</span>
              </a>
            </div>
          </div>

          {/* Right Media */}
          <div className="lg:col-span-5">
            <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_24px_60px_-32px_rgba(15,37,87,0.3)] dark:border-blue-900/70 dark:bg-[#0C1832]">
              <SafeImage
                src="/src/assets/images/computer_repair_bench_1795775142146.jpg"
                alt="Computer hardware repair, SSD upgrade and diagnostic tools workbench"
                fallbackTitle="Computer Repair & Doorstep Support"
                className="aspect-[4/3] w-full flex-1 object-cover lg:aspect-auto lg:h-full"
              />
              <div className="border-t border-slate-200/80 bg-[#F7FAFF] px-5 py-3.5 text-xs font-medium text-slate-600 dark:border-blue-900/60 dark:bg-[#081228] dark:text-slate-300">
                {t.serviceNote}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
