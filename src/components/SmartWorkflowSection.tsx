import React from 'react';
import { ArrowRight, CalendarCheck2, CheckCircle2, Clock, SearchCheck } from 'lucide-react';
import type { Language } from '../types.ts';
import { TRANSLATIONS } from '../data/translations';

interface SmartWorkflowSectionProps {
  lang: Language;
  onStartBooking: () => void;
  onOpenTracker: () => void;
}

export const SmartWorkflowSection: React.FC<SmartWorkflowSectionProps> = ({
  lang,
  onStartBooking,
  onOpenTracker,
}) => {
  const t = TRANSLATIONS[lang].smartWorkflow;
  const stages = TRANSLATIONS[lang].trackModal.stages;

  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-[#07122B] py-16 text-white sm:py-22 dark:border-blue-950/80 dark:bg-[#060E20]">
      <div
        aria-hidden="true"
        className="bg-tech-grid pointer-events-none absolute inset-0 opacity-30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-10 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(6,182,212,0.26),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left: 4-Step Smart Booking Flow */}
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wide text-cyan-300 sm:text-sm">
              {t.kicker}
            </p>
            <h2
              className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {t.title}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100/85 sm:text-base">
              {t.subtitle}
            </p>

            <ol className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {t.steps.map((step) => (
                <li
                  key={step.num}
                  className="rounded-2xl border border-cyan-400/15 bg-white/[0.04] p-5 backdrop-blur-md transition-colors hover:border-cyan-400/35"
                >
                  <span className="font-mono-num text-sm font-bold text-cyan-300">
                    {step.num}.
                  </span>
                  <h3 className="mt-2 font-display text-base font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-blue-100/80 sm:text-sm">
                    {step.desc}
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartBooking}
                className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] via-[#1D4ED8] to-[#0891B2] px-6 py-3 text-sm font-semibold text-white shadow-lg ring-1 ring-cyan-300/35 transition-transform duration-150 hover:-translate-y-0.5"
              >
                <CalendarCheck2 className="h-4 w-4 text-cyan-200" aria-hidden="true" />
                <span>{t.ctaStartBooking}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenTracker}
                className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl border border-cyan-300/25 bg-white/8 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-cyan-300/50 hover:bg-white/15"
              >
                <SearchCheck className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                <span>{t.ctaTrackNow}</span>
              </button>
            </div>
          </div>

          {/* Right: Visual Application Progress Tracker Preview */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-cyan-400/25 bg-[#09193C]/90 p-6 shadow-2xl backdrop-blur-xl sm:p-7">
              <p className="font-display text-lg font-bold text-white">{t.trackerPreviewTitle}</p>
              <p className="mt-1 text-xs text-cyan-200/80">{t.trackerPreviewSub}</p>

              <ol className="mt-6 space-y-5">
                {stages.map((stage, idx) => {
                  const isFirst = idx === 0;
                  const isSecond = idx === 1;
                  return (
                    <li key={stage.label} className="relative flex items-start gap-4">
                      {idx < stages.length - 1 && (
                        <span
                          aria-hidden="true"
                          className={`absolute top-8 left-4 h-7 w-0.5 ${
                            isFirst ? 'bg-cyan-400' : 'bg-white/15'
                          }`}
                        />
                      )}
                      <span
                        className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                          isFirst
                            ? 'border-cyan-300 bg-cyan-400/20 text-cyan-200'
                            : isSecond
                              ? 'border-blue-300/70 bg-blue-500/20 text-blue-200'
                              : 'border-white/20 bg-white/5 text-slate-400'
                        }`}
                      >
                        {isFirst ? (
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        ) : isSecond ? (
                          <Clock className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <span className="font-mono-num text-xs font-semibold">0{idx + 1}</span>
                        )}
                      </span>
                      <div className="min-w-0 pt-0.5">
                        <p className="font-display text-sm font-semibold text-white">
                          {stage.label}
                        </p>
                        <p className="mt-0.5 text-xs text-blue-200/75">{stage.desc}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
