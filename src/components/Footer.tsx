import React from 'react';
import { BadgeCheck, Building2, Clock, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import type { BusinessCredentials, Language, PortalSectionId, ServiceCategory } from '../types.ts';
import { CATEGORY_META } from '../data/services';
import { PORTAL_SECTIONS } from '../data/notificationCatalog';
import { BUSINESS_INFO, TRANSLATIONS } from '../data/translations';
import { DEFAULT_BUSINESS_CREDENTIALS } from '../services/credentialsApi';
import { buildWhatsAppUrl } from '../utils/storage';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  lang: Language;
  credentials?: BusinessCredentials;
  onOpenBooking: () => void;
  onOpenTrack: () => void;
  onOpenLogin: () => void;
  onOpenAdmin: () => void;
  onSelectCategory: (category: ServiceCategory) => void;
  onSelectPortalSection?: (section: PortalSectionId) => void;
}

export const Footer: React.FC<FooterProps> = ({
  lang,
  credentials = DEFAULT_BUSINESS_CREDENTIALS,
  onOpenBooking,
  onOpenTrack,
  onOpenLogin,
  onOpenAdmin,
  onSelectCategory,
  onSelectPortalSection,
}) => {
  const t = TRANSLATIONS[lang].footer;
  const navT = TRANSLATIONS[lang].nav;
  const currentYear = new Date().getFullYear();

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const whatsappLink = buildWhatsAppUrl(
    BUSINESS_INFO.whatsappNumber,
    lang === 'en'
      ? 'Namaste Neha Enterprise, Laukaha. I would like assistance with a digital service.'
      : 'नमस्ते नेहा एंटरप्राइज, लौकहा। मुझे आपकी डिजिटल सेवा के लिए सहायता चाहिए।'
  );

  return (
    <footer className="relative overflow-hidden bg-[#050C1F] text-slate-300">
      <div
        aria-hidden="true"
        className="bg-tech-grid pointer-events-none absolute inset-0 opacity-20"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Direct Connect Column */}
          <div className="lg:col-span-4">
            <div className="inline-flex items-center gap-3">
              <BrandLogo size="md" />
              <div>
                <span className="block font-display text-base font-bold tracking-tight text-white sm:text-lg">
                  {BUSINESS_INFO.fullName}
                </span>
                <span className="block text-xs font-medium text-cyan-300">
                  {BUSINESS_INFO.taglineHi}
                </span>
              </div>
            </div>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
              {t.aboutLine}
            </p>

            {/* Direct Connect Action Links */}
            <div className="mt-5">
              <p className="text-xs font-semibold tracking-wide text-slate-400">
                {t.connectTitle}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/12 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={`tel:${BUSINESS_INFO.phonePrimary}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-sky-400/25 bg-sky-400/10 px-3.5 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-400/20"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="font-mono-num">{BUSINESS_INFO.phonePrimary}</span>
                </a>
                <a
                  href={`mailto:${BUSINESS_INFO.email}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/12"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Email</span>
                </a>
                <PWAInstallButton lang={lang} variant="footer" />
              </div>
            </div>
          </div>

          {/* Platform Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-bold text-white">{t.quickLinks}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href="#home"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo('home');
                  }}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  {navT.home}
                </a>
              </li>
              <li>
                <a
                  href="/job-education-update"
                  onClick={(e) => {
                    e.preventDefault();
                    if (onSelectPortalSection) onSelectPortalSection('latest-updates');
                    else scrollTo('job-education-update');
                  }}
                  className="font-semibold text-cyan-300 transition-colors hover:text-white"
                >
                  {lang === 'hi' ? 'जॉब व शिक्षा अपडेट' : 'JOB & EDUCATION UPDATE'}
                </a>
              </li>
              <li>
                <a
                  href="#all-services"
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectCategory('all');
                  }}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  {navT.services}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="cursor-pointer text-slate-300 transition-colors hover:text-white"
                >
                  {navT.book}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTrack}
                  className="cursor-pointer text-slate-300 transition-colors hover:text-white"
                >
                  {navT.track}
                </button>
              </li>
              <li>
                <a
                  href="#journey"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo('journey');
                  }}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  {navT.journey}
                </a>
              </li>
              <li>
                <a
                  href="#proprietor"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo('proprietor');
                  }}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  {navT.about}
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo('contact');
                  }}
                  className="text-slate-300 transition-colors hover:text-white"
                >
                  {navT.contact}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="cursor-pointer text-slate-300 transition-colors hover:text-white"
                >
                  {navT.login}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="cursor-pointer text-cyan-300/90 transition-colors hover:text-white"
                >
                  {lang === 'hi' ? 'एडमिन पोर्टल' : 'Admin Portal'}
                </button>
              </li>
            </ul>
          </div>

          {/* All 8 Service Desks (Actively filters ServiceDiscoverySection) */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-bold text-white">{t.serviceAreas}</h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-300">
              {CATEGORY_META.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className="cursor-pointer text-left transition-colors hover:text-sky-300"
                  >
                    {cat.name[lang]}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Business Credentials & Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-bold text-white">{t.credentialsTitle}</h3>
            <ul className="mt-3.5 space-y-2 text-xs text-slate-300">
              {t.credentialsItems.map((cred) => (
                <li key={cred} className="flex items-start gap-2">
                  <ShieldCheck
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300"
                    aria-hidden="true"
                  />
                  <span>{cred}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-6 font-display text-sm font-bold text-white">{t.reachUs}</h3>
            <ul className="mt-3 space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
                <span>{lang === 'en' ? BUSINESS_INFO.locationEn : BUSINESS_INFO.locationHi}</span>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
                <span className="font-mono-num">
                  <a
                    href={`tel:${BUSINESS_INFO.phonePrimary}`}
                    className="hover:text-white hover:underline"
                  >
                    {BUSINESS_INFO.phonePrimary}
                  </a>
                  {' / '}
                  <a
                    href={`tel:${BUSINESS_INFO.phoneSecondary}`}
                    className="hover:text-white hover:underline"
                  >
                    {BUSINESS_INFO.phoneSecondary}
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
                <span className="leading-relaxed">
                  {lang === 'en' ? BUSINESS_INFO.hoursEn : BUSINESS_INFO.hoursHi}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bihar Job Alert & Education Portal Quick Section Links */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#08132B]/70 px-4 py-4 sm:px-5">
          <p className="text-[11px] font-semibold tracking-wide text-cyan-300 uppercase">
            {lang === 'hi'
              ? 'जॉब व शिक्षा अपडेट — बिहार लाइव पोर्टल सेक्शन'
              : 'JOB & EDUCATION UPDATE — Bihar Portal Sections'}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-300">
            {PORTAL_SECTIONS.map((sec) => (
              <a
                key={sec.id}
                href={`/job-education-update/${sec.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  if (onSelectPortalSection) onSelectPortalSection(sec.id);
                  else scrollTo('job-education-update');
                }}
                className="transition-colors hover:text-cyan-300"
              >
                {sec.label[lang]}
              </a>
            ))}
          </div>
        </div>

        {/* Compact Business Registration & Credentials Strip */}
        <div className="mt-4 rounded-2xl border border-cyan-500/20 bg-[#08132B]/90 px-4 py-4 sm:px-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wide text-cyan-300 uppercase">
                {lang === 'hi'
                  ? 'व्यवसाय पंजीकरण विवरण'
                  : 'Business Registration & Credentials'}
              </p>
              <p className="mt-0.5 text-xs text-slate-300">
                <strong className="font-display text-white">{credentials.businessName}</strong>
                <span aria-hidden="true" className="mx-1.5 text-slate-500">
                  ·
                </span>
                <span>{credentials.businessLocation}</span>
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <div className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-[#050C24] px-3 py-2 text-xs">
                <Building2 className="h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
                <span className="text-slate-400">
                  {lang === 'hi' ? 'उद्यम:' : 'Udyam Reg:'}
                </span>
                <span className="font-mono-num font-bold text-white">
                  {credentials.udyamRegistrationNumber}
                </span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#050C24] px-3 py-2 text-xs">
                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
                <span className="text-slate-400">
                  {lang === 'hi' ? 'CSC / VLE ID:' : 'CSC / VLE ID:'}
                </span>
                <span className="font-mono-num font-bold text-cyan-200">
                  {credentials.cscVleId}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-400">
              © {currentYear} {credentials.businessName}. {t.rights}
            </p>
            <p className="max-w-xl text-xs text-slate-400">{t.disclaimer}</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
