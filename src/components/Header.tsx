import React, { useEffect, useRef, useState } from 'react';
import { Bell, CalendarCheck2, ChevronDown, Globe, GraduationCap, Lock, LogIn, Menu, Moon, Phone, SearchCheck, ShieldCheck, Sun, User, X } from 'lucide-react';
import type { CustomerProfile, Language, PortalSectionId, Theme } from '../types.ts';
import { PORTAL_SECTIONS } from '../data/notificationCatalog';
import { BUSINESS_INFO, TRANSLATIONS } from '../data/translations';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  lang: Language;
  theme: Theme;
  customer: CustomerProfile | null;
  unreadNotificationCount: number;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onOpenNotifications: () => void;
  onSelectPortalSection: (section: PortalSectionId) => void;
  onOpenBooking: () => void;
  onOpenTrack: () => void;
  onOpenLogin: () => void;
  onOpenAdmin: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  theme,
  customer,
  unreadNotificationCount,
  onToggleLanguage,
  onToggleTheme,
  onOpenNotifications,
  onSelectPortalSection,
  onOpenBooking,
  onOpenTrack,
  onOpenLogin,
  onOpenAdmin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);
  const [jobMenuOpen, setJobMenuOpen] = useState(false);
  const [mobileJobSectionsOpen, setMobileJobSectionsOpen] = useState(false);
  const loginMenuRef = useRef<HTMLDivElement | null>(null);
  const desktopJobMenuRef = useRef<HTMLDivElement | null>(null);
  const tabletJobMenuRef = useRef<HTMLDivElement | null>(null);
  const t = TRANSLATIONS[lang].nav;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setLoginMenuOpen(false);
        setJobMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!loginMenuOpen && !jobMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (loginMenuRef.current && !loginMenuRef.current.contains(target)) {
        setLoginMenuOpen(false);
      }
      const insideDesktopJob = desktopJobMenuRef.current?.contains(target) ?? false;
      const insideTabletJob = tabletJobMenuRef.current?.contains(target) ?? false;
      if (!insideDesktopJob && !insideTabletJob) {
        setJobMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [loginMenuOpen, jobMenuOpen]);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    setLoginMenuOpen(false);
    setJobMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handlePickPortalSection = (sec: PortalSectionId) => {
    setJobMenuOpen(false);
    setMobileMenuOpen(false);
    setLoginMenuOpen(false);
    onSelectPortalSection(sec);
  };

  const handleSelectCustomerLogin = () => {
    setLoginMenuOpen(false);
    setMobileMenuOpen(false);
    onOpenLogin();
  };

  const handleSelectAdminLogin = () => {
    setLoginMenuOpen(false);
    setMobileMenuOpen(false);
    onOpenAdmin();
  };

  const firstName = customer?.name.split(/\s+/)[0] || '';

  const renderPrimaryNavItems = (menuContainerRef: React.RefObject<HTMLDivElement | null>) => (
    <>
      <a
        href="#home"
        onClick={(e) => {
          e.preventDefault();
          handleNavClick('home');
        }}
        className="shrink-0 whitespace-nowrap rounded-md px-1 py-1.5 transition-colors hover:text-[#1D4ED8] dark:hover:text-cyan-300"
      >
        {t.home}
      </a>

      <a
        href="#all-services"
        onClick={(e) => {
          e.preventDefault();
          handleNavClick('all-services');
        }}
        className="shrink-0 whitespace-nowrap rounded-md px-1 py-1.5 transition-colors hover:text-[#1D4ED8] dark:hover:text-cyan-300"
      >
        {t.services}
      </a>

      {/* Prominent JOB & EDUCATION UPDATE Mega Dropdown (All 14 Sections) */}
      <div ref={menuContainerRef} className="relative shrink-0">
        <button
          type="button"
          onClick={() => {
            setLoginMenuOpen(false);
            setJobMenuOpen((prev) => !prev);
          }}
          aria-haspopup="menu"
          aria-expanded={jobMenuOpen}
          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-[#1D4ED8]/25 bg-blue-50/90 px-2 text-[11px] font-bold tracking-tight text-[#0B1E4B] transition-colors hover:border-[#1D4ED8] hover:bg-blue-100/80 2xl:gap-1.5 2xl:px-2.5 2xl:text-xs dark:border-cyan-400/35 dark:bg-cyan-500/15 dark:text-cyan-200 dark:hover:bg-cyan-500/25"
        >
          <GraduationCap
            className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8] dark:text-cyan-300"
            aria-hidden="true"
          />
          <span>{lang === 'hi' ? 'जॉब व शिक्षा अपडेट' : 'JOB & EDUCATION UPDATE'}</span>
          <ChevronDown
            className={`h-3 w-3 shrink-0 transition-transform duration-150 ${
              jobMenuOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {jobMenuOpen && (
          <div
            role="menu"
            aria-label="Job and Education Update Sections"
            className="absolute left-1/2 z-50 mt-2 max-h-[calc(100vh-6rem)] w-[540px] max-w-[calc(100vw-2rem)] -translate-x-1/2 overflow-y-auto rounded-2xl border border-slate-200/95 bg-white p-3 shadow-2xl ring-1 ring-slate-900/5 dark:border-cyan-500/25 dark:bg-[#08132B] dark:ring-cyan-400/10"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-2 pb-2 dark:border-cyan-500/15">
              <span className="text-[11px] font-bold tracking-wider text-[#1D4ED8] uppercase dark:text-cyan-300">
                {lang === 'hi'
                  ? 'बिहार जॉब अलर्ट एवं शिक्षा पोर्टल (14 सेक्शन)'
                  : 'Bihar Job Alert & Education Portal (14 Sections)'}
              </span>
              <button
                type="button"
                onClick={() => handlePickPortalSection('latest-updates')}
                className="cursor-pointer text-[11px] font-semibold text-slate-500 hover:text-[#1D4ED8] dark:text-slate-300 dark:hover:text-cyan-300"
              >
                {lang === 'hi' ? 'सभी देखें →' : 'View Portal →'}
              </button>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1">
              {PORTAL_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  role="menuitem"
                  onClick={() => handlePickPortalSection(sec.id)}
                  className="flex cursor-pointer flex-col rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-blue-50/80 dark:hover:bg-cyan-500/10"
                >
                  <span className="font-display text-xs font-bold text-[#050C24] dark:text-white">
                    {sec.label[lang]}
                  </span>
                  <span className="mt-0.5 line-clamp-1 text-[10px] text-slate-500 dark:text-slate-400">
                    {sec.description[lang]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onOpenBooking}
        className="shrink-0 cursor-pointer whitespace-nowrap rounded-md px-1 py-1.5 transition-colors hover:text-[#1D4ED8] dark:hover:text-cyan-300"
      >
        {t.book}
      </button>
      <button
        type="button"
        onClick={onOpenTrack}
        className="shrink-0 cursor-pointer whitespace-nowrap rounded-md px-1 py-1.5 transition-colors hover:text-[#1D4ED8] dark:hover:text-cyan-300"
      >
        {t.track}
      </button>
      <a
        href="#proprietor"
        onClick={(e) => {
          e.preventDefault();
          handleNavClick('proprietor');
        }}
        className="shrink-0 whitespace-nowrap rounded-md px-1 py-1.5 transition-colors hover:text-[#1D4ED8] dark:hover:text-cyan-300"
      >
        {t.about}
      </a>
      <a
        href="#contact"
        onClick={(e) => {
          e.preventDefault();
          handleNavClick('contact');
        }}
        className="shrink-0 whitespace-nowrap rounded-md px-1 py-1.5 transition-colors hover:text-[#1D4ED8] dark:hover:text-cyan-300"
      >
        {t.contact}
      </a>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/92 backdrop-blur-xl transition-colors duration-150 dark:border-cyan-500/15 dark:bg-[#050C22]/92">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-2.5 sm:h-[66px] sm:gap-3 sm:px-4 xl:gap-3 xl:px-4 2xl:gap-5 2xl:px-6">
        {/* Zone 1: Official Logo + Single-Line Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="inline-flex min-w-0 shrink items-center gap-1.5 whitespace-nowrap rounded-md py-1 text-[#050C24] sm:shrink-0 sm:gap-2 dark:text-white"
        >
          <BrandLogo size="sm" />
          <span className="truncate font-display text-xs font-bold tracking-tight text-[#050C24] sm:text-[15px] xl:text-sm 2xl:text-base dark:text-white">
            NEHA ENTERPRISE
          </span>
        </a>

        {/* Zone 2 (Desktop >= 1280px): Single-Row Navigation Links */}
        <nav
          aria-label="Primary"
          className="hidden min-w-0 flex-1 items-center justify-center gap-2 text-[12.5px] font-medium text-slate-600 xl:flex 2xl:gap-4 2xl:text-sm dark:text-slate-300"
        >
          {renderPrimaryNavItems(desktopJobMenuRef)}
        </nav>

        {/* Zone 3: Language, Theme, Notifications, Install App, Login & Mobile Menu */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5 2xl:gap-2">
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={lang === 'en' ? 'Switch to Hindi' : 'Switch to English'}
            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-slate-200/90 bg-slate-50/90 px-1.5 text-[11px] font-semibold text-slate-800 transition-colors hover:border-cyan-400 hover:bg-cyan-50/50 sm:h-9 sm:gap-1.5 sm:px-2.5 sm:text-xs dark:border-cyan-500/20 dark:bg-[#0B1734] dark:text-slate-100 dark:hover:border-cyan-400"
          >
            <Globe className="hidden h-3.5 w-3.5 text-[#0891B2] sm:inline-block dark:text-cyan-300" aria-hidden="true" />
            <span>{lang === 'en' ? 'हिंदी' : 'EN'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200/90 bg-slate-50/90 text-slate-700 transition-colors hover:border-cyan-400 hover:bg-cyan-50/50 sm:h-9 sm:w-9 dark:border-cyan-500/20 dark:bg-[#0B1734] dark:text-cyan-300 dark:hover:border-cyan-400"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setLoginMenuOpen(false);
              setJobMenuOpen(false);
              onOpenNotifications();
            }}
            aria-label={
              unreadNotificationCount > 0
                ? lang === 'hi'
                  ? `सूचनाएं और जॉब अलर्ट (${unreadNotificationCount} अपठित)`
                  : `Notifications & Job Alerts (${unreadNotificationCount} unread)`
                : lang === 'hi'
                  ? 'सूचनाएं और जॉब अलर्ट'
                  : 'Notifications & Job Alerts'
            }
            title={lang === 'hi' ? 'सूचनाएं और सरकारी जॉब अलर्ट' : 'Notifications & Govt Job Alerts'}
            className="relative inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200/90 bg-slate-50/90 text-slate-700 transition-colors hover:border-cyan-400 hover:bg-cyan-50/50 sm:h-9 sm:w-9 dark:border-cyan-500/20 dark:bg-[#0B1734] dark:text-cyan-300 dark:hover:border-cyan-400"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadNotificationCount > 0 && (
              <span className="font-mono-num absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-[#050C22]">
                {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
              </span>
            )}
          </button>

          <PWAInstallButton lang={lang} variant="header" />

          <div ref={loginMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setJobMenuOpen(false);
                setLoginMenuOpen((prev) => !prev);
              }}
              aria-haspopup="menu"
              aria-expanded={loginMenuOpen}
              aria-label={customer ? `${firstName} — ${t.login}` : t.login}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-0 text-xs font-semibold text-white shadow-sm transition-all duration-150 hover:opacity-95 sm:h-9 sm:w-auto sm:gap-1.5 sm:px-3 xl:px-3.5"
            >
              {customer ? (
                <>
                  <User className="h-4 w-4 text-cyan-200" aria-hidden="true" />
                  <span className="hidden max-w-[72px] truncate sm:inline">{firstName}</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4 text-cyan-200" aria-hidden="true" />
                  <span className="hidden sm:inline">{t.login}</span>
                </>
              )}
              <ChevronDown
                className={`hidden h-3.5 w-3.5 text-cyan-100 transition-transform duration-150 sm:inline-block ${
                  loginMenuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {loginMenuOpen && (
              <div
                role="menu"
                aria-label={lang === 'hi' ? 'लॉगिन विकल्प' : 'Login Options'}
                className="absolute right-0 mt-2 w-[296px] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border border-slate-200/95 bg-white p-2 shadow-2xl ring-1 ring-slate-900/5 dark:border-cyan-500/25 dark:bg-[#08132B] dark:ring-cyan-400/10"
              >
                <div className="px-2.5 pb-1.5 pt-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase dark:text-cyan-300/70">
                  {lang === 'hi' ? 'पोर्टल चुनें' : 'Select Portal'}
                </div>

                {/* Option 1: Customer Login */}
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSelectCustomerLogin}
                  className="flex w-full cursor-pointer items-start gap-3 rounded-xl p-2.5 text-left transition-colors hover:bg-cyan-50/80 dark:hover:bg-cyan-500/10"
                >
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#0891B2] text-white shadow-sm">
                    <User className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-display text-xs font-bold text-[#050C24] dark:text-white">
                        {lang === 'hi' ? 'ग्राहक लॉगिन (Customer Login)' : 'Customer Login'}
                      </span>
                      {customer && (
                        <span className="truncate rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                          {firstName}
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-slate-500 dark:text-slate-300">
                      {lang === 'hi'
                        ? 'पंजीकरण, साइन-इन, बुकिंग और आवेदन ट्रैकिंग के लिए'
                        : 'Customer registration, sign-in, bookings & application tracking'}
                    </span>
                  </span>
                </button>

                {/* Clear Visual Divider separating Customer & Staff Auth */}
                <div
                  role="separator"
                  className="my-1.5 border-t border-slate-200/90 dark:border-cyan-500/15"
                />

                {/* Option 2: Admin Login */}
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSelectAdminLogin}
                  className="flex w-full cursor-pointer items-start gap-3 rounded-xl p-2.5 text-left transition-colors hover:bg-slate-100/90 dark:hover:bg-white/5"
                >
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0B1E4B] text-cyan-300 shadow-sm dark:bg-[#102552]">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-display text-xs font-bold text-[#050C24] dark:text-white">
                        {lang === 'hi' ? 'एडमिन लॉगिन (Admin Login)' : 'Admin Login'}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-cyan-500/15 dark:text-cyan-200">
                        <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                        <span>{lang === 'hi' ? 'स्टाफ' : 'Staff'}</span>
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-slate-500 dark:text-slate-300">
                      {lang === 'hi'
                        ? 'अधिकृत NEHA ENTERPRISE स्टाफ के लिए सुरक्षित एडमिन पोर्टल'
                        : 'Authorized NEHA ENTERPRISE staff portal (secure passcode)'}
                    </span>
                  </span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setLoginMenuOpen(false);
              setJobMenuOpen(false);
              setMobileMenuOpen((prev) => !prev);
            }}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? t.closeMenu : t.menu}
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 transition-colors hover:bg-slate-50 sm:h-9 sm:w-9 md:hidden dark:border-cyan-500/20 dark:bg-[#0B1734] dark:text-slate-100"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Tablet & Small Laptop Navigation Rail (768px–1279px): All menus visible cleanly without crowding or hiding */}
      <nav
        aria-label="Tablet and Laptop Navigation"
        className="hidden border-t border-slate-200/70 bg-slate-50/75 md:block xl:hidden dark:border-cyan-500/15 dark:bg-[#07112B]/80"
      >
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-1.5 text-[12.5px] font-medium text-slate-700 lg:gap-x-5 lg:text-[13px] dark:text-slate-200">
          {renderPrimaryNavItems(tabletJobMenuRef)}
        </div>
      </nav>

      {/* Mobile Navigation Drawer (< 768px) */}
      {mobileMenuOpen && (
        <div className="max-h-[calc(100dvh-64px)] overflow-y-auto border-t border-slate-200/90 bg-white/98 px-4 pb-6 pt-4 shadow-2xl backdrop-blur-xl md:hidden dark:border-cyan-500/20 dark:bg-[#050C22]/98">
          <p className="px-3 text-xs font-medium text-[#0891B2] dark:text-cyan-300">
            {t.mobileTagline}
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenBooking();
              }}
              className="flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#0891B2] px-3 text-xs font-semibold text-white"
            >
              <CalendarCheck2 className="h-4 w-4 text-cyan-100" aria-hidden="true" />
              <span>{t.book}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenTrack();
              }}
              className="flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#050C24] dark:border-cyan-500/25 dark:bg-[#0B1734] dark:text-slate-100"
            >
              <SearchCheck className="h-4 w-4 text-[#0891B2] dark:text-cyan-300" aria-hidden="true" />
              <span>{t.track}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenNotifications();
            }}
            className="mt-2.5 flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-cyan-300/70 bg-cyan-50/70 px-3.5 text-xs font-semibold text-[#050C24] transition-colors hover:bg-cyan-100/80 dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-100"
          >
            <span className="inline-flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#0891B2] dark:text-cyan-300" aria-hidden="true" />
              <span>
                {lang === 'hi'
                  ? 'सरकारी नौकरी व सेवा सूचनाएं'
                  : 'Govt Job & Service Alerts'}
              </span>
            </span>
            {unreadNotificationCount > 0 && (
              <span className="font-mono-num rounded-md bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">
                {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
              </span>
            )}
          </button>

          {/* Mobile Prominent JOB & EDUCATION UPDATE Expandable 14-Section Menu */}
          <div className="mt-2.5 overflow-hidden rounded-xl border border-[#1D4ED8]/25 bg-blue-50/70 dark:border-cyan-500/25 dark:bg-[#0B1734]">
            <button
              type="button"
              onClick={() => setMobileJobSectionsOpen((prev) => !prev)}
              aria-expanded={mobileJobSectionsOpen}
              className="flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2 px-3.5 text-xs font-bold text-[#0B1E4B] dark:text-cyan-200"
            >
              <span className="inline-flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-300" aria-hidden="true" />
                <span>{lang === 'hi' ? 'जॉब व शिक्षा अपडेट (14 सेक्शन)' : 'JOB & EDUCATION UPDATE'}</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-150 ${
                  mobileJobSectionsOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {mobileJobSectionsOpen && (
              <div className="grid grid-cols-2 gap-1 border-t border-slate-200/80 bg-white/80 p-2 dark:border-cyan-500/15 dark:bg-[#050C22]/80">
                {PORTAL_SECTIONS.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handlePickPortalSection(sec.id)}
                    className="cursor-pointer rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#1D4ED8] dark:text-slate-200 dark:hover:bg-cyan-500/10"
                  >
                    {sec.label[lang]}
                  </button>
                ))}
              </div>
            )}
          </div>

          <nav aria-label="Mobile Navigation" className="mt-3 flex flex-col gap-0.5">
            {[
              { id: 'home', label: t.home },
              { id: 'all-services', label: t.services },
              { id: 'mobile-app', label: lang === 'hi' ? 'मोबाइल ऐप (PWA)' : 'Mobile App' },
              { id: 'journey', label: t.journey },
              { id: 'proprietor', label: t.about },
              { id: 'contact', label: t.contact },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-semibold text-slate-800 hover:bg-cyan-50/70 hover:text-[#1D4ED8] dark:text-slate-100 dark:hover:bg-cyan-500/10"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 space-y-2.5 border-t border-slate-200 pt-4 dark:border-cyan-500/15">
            <p className="px-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase dark:text-cyan-300/70">
              {lang === 'hi' ? 'लॉगिन विकल्प' : 'Login Options'}
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleSelectCustomerLogin}
                className="flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-xl border border-cyan-400/35 bg-cyan-50/80 px-3.5 py-2 text-left text-[#050C24] transition-colors hover:bg-cyan-100/80 dark:border-cyan-400/30 dark:bg-cyan-500/15 dark:text-cyan-100"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#1D4ED8] to-[#0891B2] text-white">
                  <User className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold">
                    {customer
                      ? `${lang === 'hi' ? 'ग्राहक खाता' : 'Customer Login'} · ${firstName}`
                      : lang === 'hi'
                        ? 'ग्राहक लॉगिन'
                        : 'Customer Login'}
                  </span>
                  <span className="block truncate text-[10px] text-slate-600 dark:text-cyan-200/80">
                    {lang === 'hi'
                      ? 'बुकिंग व आवेदन ट्रैकिंग'
                      : 'Sign-in, bookings & tracking'}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={handleSelectAdminLogin}
                className="flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-left text-[#050C24] transition-colors hover:border-[#1D4ED8] dark:border-cyan-500/20 dark:bg-[#0B1734] dark:text-slate-100"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B1E4B] text-cyan-300 dark:bg-[#102552]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold">
                    {lang === 'hi' ? 'एडमिन लॉगिन (स्टाफ)' : 'Admin Login'}
                  </span>
                  <span className="block truncate text-[10px] text-slate-500 dark:text-slate-400">
                    {lang === 'hi'
                      ? 'अधिकृत स्टाफ एडमिन पोर्टल'
                      : 'Authorized staff passcode portal'}
                  </span>
                </span>
              </button>
            </div>

            <a
              href={`tel:${BUSINESS_INFO.phonePrimary}`}
              className="font-mono-num inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs font-semibold text-slate-800 dark:border-cyan-500/20 dark:bg-[#0B1734] dark:text-slate-200"
            >
              <Phone className="h-3.5 w-3.5 text-[#0891B2] dark:text-cyan-300" aria-hidden="true" />
              <span>{BUSINESS_INFO.phonePrimary}</span>
            </a>
          </div>
          <PWAInstallButton lang={lang} variant="drawer" />
        </div>
      )}
    </header>
  );
};
