import React from 'react';
import { MotionConfig, motion } from 'motion/react';
import { ArrowRight, CalendarCheck2, Clock, MapPin, Phone, SearchCheck, ShieldCheck } from 'lucide-react';
import type { Language } from '../types.ts';
import { BUSINESS_INFO, TRANSLATIONS } from '../data/translations';
import { BrandLogo } from './BrandLogo';
import { SafeImage } from './SafeImage';
import { PWAInstallButton } from './PWAInstallButton';

interface HeroSectionProps {
  lang: Language;
  onOpenBooking: () => void;
  onOpenTrack: () => void;
  onExploreServices: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const HeroSection: React.FC<HeroSectionProps> = ({
  lang,
  onOpenBooking,
  onOpenTrack,
  onExploreServices,
}) => {
  const t = TRANSLATIONS[lang].hero;

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="home"
        className="relative overflow-hidden bg-gradient-to-b from-[#030819] via-[#071436] to-[#0B2050] text-white"
      >
        {/* Subtle Architectural Tech Grid & Atmospheric Cyan-Blue Light Fields */}
        <div
          aria-hidden="true"
          className="bg-tech-grid pointer-events-none absolute inset-0 opacity-45"
        />
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.4, 0.65, 0.4], scale: [1, 1.05, 1] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-32 -left-24 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.34),transparent_68%)]"
        />
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.25, 0.45, 0.25], scale: [1, 1.06, 1] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-16 bottom-0 h-[520px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(6,182,212,0.24),transparent_68%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#22D3EE] to-[#2563EB] opacity-85"
        />

        <div className="relative mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 sm:pt-14 sm:pb-16 lg:px-8 lg:pt-18 lg:pb-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left Column: Brand Signature, Balanced Headline & Primary Actions */}
            <div className="min-w-0 lg:col-span-6">
              {/* Brand Lockup + Trusted Since 2005 */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
                className="flex items-center gap-4"
              >
                <BrandLogo size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-display text-sm font-bold tracking-wide text-white sm:text-base">
                      {t.brandTitle}
                    </span>
                    <span aria-hidden="true" className="hidden text-cyan-400/70 sm:inline">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 sm:text-sm">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{t.trustedBadge}</span>
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-snug text-blue-200/90 sm:text-sm">
                    {t.tagline}
                  </p>
                </div>
              </motion.div>

              {/* Balanced Responsive Editorial Headline */}
              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
                className="mt-7 max-w-2xl font-display font-bold tracking-tight text-white"
                style={{
                  fontSize: 'clamp(1.95rem, 3.9vw, 3.55rem)',
                  lineHeight: lang === 'hi' ? 1.24 : 1.18,
                  textWrap: 'balance',
                }}
              >
                <span className="block">{t.headingPrimary}</span>
                <span className="mt-1.5 block bg-gradient-to-r from-[#22D3EE] via-[#60A5FA] to-white bg-clip-text text-transparent">
                  {t.headingAccent}
                </span>
              </motion.h1>

              {t.headingEnSub && (
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.14, ease: EASE_OUT }}
                  className="mt-3.5 max-w-xl font-display text-sm font-medium leading-relaxed text-cyan-200 sm:text-base lg:text-lg"
                >
                  {t.headingEnSub}
                </motion.p>
              )}

              {/* Supporting Copy */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.18, ease: EASE_OUT }}
                className="mt-4 max-w-xl space-y-2"
              >
                <p className="text-sm leading-relaxed text-slate-100 sm:text-base lg:text-[17px]">
                  {t.subtitle}
                </p>
                {t.subtitleEnCompanion && (
                  <p className="text-xs leading-relaxed text-blue-200/80 sm:text-sm">
                    {t.subtitleEnCompanion}
                  </p>
                )}
              </motion.div>

              {/* Balanced Primary & Secondary CTA Row */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.24, ease: EASE_OUT }}
                className="mt-7 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:items-center"
              >
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="inline-flex min-h-[50px] w-full shrink-0 cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#2563EB] via-[#1D4ED8] to-[#0891B2] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_14px_34px_-10px_rgba(37,99,235,0.75)] ring-1 ring-cyan-300/40 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-10px_rgba(34,211,238,0.55)] sm:w-auto sm:px-7 sm:text-base"
                >
                  <CalendarCheck2 className="h-4 w-4 text-cyan-200" aria-hidden="true" />
                  <span>{t.ctaBook}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenTrack}
                  className="inline-flex min-h-[50px] w-full shrink-0 cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-xl border border-white/25 bg-white/8 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-150 hover:-translate-y-0.5 hover:border-cyan-300/60 hover:bg-white/15 sm:w-auto sm:text-base"
                >
                  <SearchCheck className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                  <span>{t.ctaTrack}</span>
                </button>
              </motion.div>

              {/* Clean Utility Row: Explore Link + Optional Hero App Install Trigger */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.3, ease: EASE_OUT }}
                className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3"
              >
                <button
                  type="button"
                  onClick={onExploreServices}
                  className="group inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-xs font-semibold text-cyan-300 transition-colors hover:text-white sm:text-sm"
                >
                  <span>{t.exploreLink}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>

                <PWAInstallButton lang={lang} variant="hero-subtle" />
              </motion.div>
            </div>

            {/* Right Column: Bespoke 3D E-Governance Architecture Visualization */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: EASE_OUT }}
              className="min-w-0 lg:col-span-6"
            >
              <div className="relative overflow-hidden rounded-3xl border border-cyan-400/25 bg-[#06122D]/90 shadow-[0_34px_80px_-24px_rgba(2,6,23,0.95)] backdrop-blur-xl">
                <div
                  aria-hidden="true"
                  className="h-0.5 w-full bg-gradient-to-r from-[#22D3EE] via-[#3B82F6] to-transparent"
                />
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative"
                >
                  <SafeImage
                    src="/src/assets/images/hero_futuristic_egov_3d_1795842848493.jpg"
                    alt="3D futuristic digital e-governance hub with translucent workstations, holographic shield, and connected cloud pathways"
                    fallbackTitle="NEHA ENTERPRISE Digital Platform"
                    eager
                    className="aspect-[16/10] w-full object-cover"
                  />
                </motion.div>
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 bg-[#040B1F]/95 px-4 py-3.5 backdrop-blur-md sm:px-5 sm:py-4">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold text-white">
                      {t.illustrationLabel}
                    </p>
                    <p className="mt-0.5 text-xs text-cyan-200/80">{t.illustrationSub}</p>
                  </div>
                  <span className="font-mono-num shrink-0 text-xs font-semibold text-cyan-300">
                    nehaenterpriselkh.in
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Frosted Glass Contact & Hours Trust Bar */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28, ease: EASE_OUT }}
            className="mt-10 grid grid-cols-1 divide-y divide-white/12 rounded-2xl border border-cyan-400/20 bg-white/[0.05] backdrop-blur-xl sm:mt-12 md:grid-cols-3 md:divide-x md:divide-y-0"
          >
            <div className="flex items-start gap-3.5 p-4 sm:p-5">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-blue-200/75">{t.locationLabel}</p>
                <p className="mt-0.5 break-words text-sm font-semibold text-white">
                  {lang === 'en' ? BUSINESS_INFO.locationEn : BUSINESS_INFO.locationHi}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-4 sm:p-5">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-blue-200/75">{t.helplineLabel}</p>
                <div className="font-mono-num mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-semibold text-white">
                  <a
                    href={`tel:${BUSINESS_INFO.phonePrimary}`}
                    className="hover:text-cyan-300 hover:underline"
                  >
                    {BUSINESS_INFO.phonePrimary}
                  </a>
                  <span aria-hidden="true" className="text-white/35">
                    /
                  </span>
                  <a
                    href={`tel:${BUSINESS_INFO.phoneSecondary}`}
                    className="hover:text-cyan-300 hover:underline"
                  >
                    {BUSINESS_INFO.phoneSecondary}
                  </a>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-4 sm:p-5">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-blue-200/75">{t.centreHoursLabel}</p>
                <p className="mt-0.5 break-words text-sm font-semibold text-white">
                  {lang === 'en' ? BUSINESS_INFO.hoursEn : BUSINESS_INFO.hoursHi}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
};
