import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Filter,
  Globe,
  GraduationCap,
  MapPin,
  MessageCircle,
  RefreshCw,
  RotateCcw,
  Search,
  Share2,
  ShieldCheck,
  Star,
} from 'lucide-react';
import type {
  Language,
  NotificationRecord,
  OfficialPortalDirectoryItem,
  PortalSectionId,
} from '../types.ts';
import {
  BIHAR_DISTRICTS,
  JOB_ALERT_CATEGORIES,
  OFFICIAL_PORTAL_DIRECTORY,
  PORTAL_SECTIONS,
  QUALIFICATION_OPTIONS,
  getJobCategoryLabel,
  getNotificationCategoryLabel,
} from '../data/notificationCatalog';
import { getNotificationCanonicalUrl, isSafeHttpOrInternalPdfUrl } from '../utils/seo';

interface JobEducationPortalSectionProps {
  lang: Language;
  notifications: NotificationRecord[];
  loading: boolean;
  activeSection: PortalSectionId;
  onSelectSection: (section: PortalSectionId) => void;
  onOpenNotification: (item: NotificationRecord) => void;
  onOpenAlertPreferences: () => void;
  onBookFormHelp: (serviceId?: string) => void;
  onRefresh: () => void;
}

type LastDateFilter = 'all' | 'open' | 'expiring_7d' | 'announced';
type DirectoryGroup = OfficialPortalDirectoryItem['group'];

const ITEMS_PER_PAGE = 9;

function parseDateMs(raw?: string): number | null {
  if (!raw || !raw.trim()) return null;
  const trimmed = raw.trim();
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? `${trimmed}T23:59:59` : trimmed;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? null : ms;
}

function getFreshnessStatus(item: NotificationRecord): {
  isNew: boolean;
  isUpdated: boolean;
  isExpiringSoon: boolean;
  daysLeft: number | null;
} {
  const now = Date.now();
  const publishedMs = parseDateMs(item.publishedAt || item.publishDate || item.createdAt);
  const updatedMs = parseDateMs(item.updatedAt);
  const lastDateMs = parseDateMs(item.lastDate);

  const isNew = Boolean(
    item.isLatest || (publishedMs !== null && now - publishedMs <= 72 * 3600_000)
  );
  const isUpdated = Boolean(
    !isNew &&
      updatedMs !== null &&
      publishedMs !== null &&
      updatedMs - publishedMs > 3600_000 &&
      now - updatedMs <= 72 * 3600_000
  );

  let daysLeft: number | null = null;
  let isExpiringSoon = false;
  if (lastDateMs !== null) {
    daysLeft = Math.ceil((lastDateMs - now) / (24 * 3600_000));
    isExpiringSoon = daysLeft >= 0 && daysLeft <= 7;
  }

  return { isNew, isUpdated, isExpiringSoon, daysLeft };
}

function formatShortDate(raw?: string, fallback?: string): string {
  if (!raw || !raw.trim()) return fallback || 'Not Announced';
  const ms = parseDateMs(raw);
  if (ms === null) return raw;
  return new Date(ms).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

const DIRECTORY_GROUPS: Array<{
  id: DirectoryGroup;
  labelEn: string;
  labelHi: string;
}> = [
  { id: 'bihar_recruitment', labelEn: 'Bihar Recruitment Boards', labelHi: 'बिहार भर्ती बोर्ड' },
  { id: 'bihar_education', labelEn: 'BSEB, ITI & Entrance', labelHi: 'बिहार बोर्ड व प्रवेश' },
  { id: 'bihar_universities', labelEn: 'Bihar State Universities', labelHi: 'बिहार विश्वविद्यालय' },
  { id: 'scholarships_schemes', labelEn: 'Scholarships & Credit Card', labelHi: 'छात्रवृत्ति व योजना' },
  { id: 'central_govt', labelEn: 'Central Govt & Employment News', labelHi: 'केंद्र सरकार व रोजगार' },
];

export const JobEducationPortalSection: React.FC<JobEducationPortalSectionProps> = ({
  lang,
  notifications,
  loading,
  activeSection,
  onSelectSection,
  onOpenNotification,
  onOpenAlertPreferences,
  onBookFormHelp,
  onRefresh,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [qualificationFilter, setQualificationFilter] = useState('all');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [lastDateFilter, setLastDateFilter] = useState<LastDateFilter>('all');
  const [page, setPage] = useState(1);
  const [directoryGroup, setDirectoryGroup] = useState<DirectoryGroup>('bihar_recruitment');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeSectionMeta = useMemo(
    () => PORTAL_SECTIONS.find((s) => s.id === activeSection) || PORTAL_SECTIONS[0],
    [activeSection]
  );

  // Only verified & published Job/Education items (exclude pure NEHA internal price alerts from job portal)
  const portalUpdates = useMemo(() => {
    const allowedAll = new Set(PORTAL_SECTIONS[0].categories);
    return notifications
      .filter(
        (n) =>
          n.status === 'published' &&
          n.verificationStatus === 'verified' &&
          allowedAll.has(n.category)
      )
      .sort((a, b) => {
        if (Boolean(a.isImportant) !== Boolean(b.isImportant)) {
          return a.isImportant ? -1 : 1;
        }
        return (b.publishedAt || b.updatedAt || '').localeCompare(
          a.publishedAt || a.updatedAt || ''
        );
      });
  }, [notifications]);

  // Unique departments from real updates + standard Bihar boards
  const departmentOptions = useMemo(() => {
    const dynamicDepts = Array.from(
      new Set(
        portalUpdates
          .map((n) => (n.department || '').trim())
          .filter(Boolean)
      )
    );
    const standard = JOB_ALERT_CATEGORIES.map((j) => j.label.en);
    return Array.from(new Set([...dynamicDepts, ...standard]));
  }, [portalUpdates]);

  const importantUpdates = useMemo(() => {
    return portalUpdates
      .filter((item) => {
        const fresh = getFreshnessStatus(item);
        return item.isImportant || item.isLatest || fresh.isExpiringSoon;
      })
      .slice(0, 4);
  }, [portalUpdates]);

  const filteredUpdates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const sectionCatSet = new Set(activeSectionMeta.categories);
    const now = Date.now();

    return portalUpdates.filter((item) => {
      if (activeSection !== 'latest-updates' && !sectionCatSet.has(item.category)) {
        return false;
      }

      if (q) {
        const haystack = [
          item.title,
          item.description,
          item.department || '',
          item.qualification || '',
          item.eligibility || '',
          item.district || '',
          getNotificationCategoryLabel(item.category, 'en'),
          getJobCategoryLabel(item.jobCategory, 'en'),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (qualificationFilter !== 'all') {
        const qualHaystack = `${item.qualification || ''} ${item.eligibility || ''}`.toLowerCase();
        const token = qualificationFilter.split('(')[0].split('/')[0].trim().toLowerCase();
        if (!qualHaystack.includes(token)) return false;
      }

      if (districtFilter !== 'all') {
        const itemDistrict = (item.district || 'All Bihar').toLowerCase();
        const selected = districtFilter.toLowerCase();
        if (selected === 'all bihar') {
          if (itemDistrict !== 'all bihar' && itemDistrict !== 'all india') return false;
        } else if (itemDistrict !== selected && itemDistrict !== 'all bihar' && itemDistrict !== 'all india') {
          return false;
        }
      }

      if (departmentFilter !== 'all') {
        const deptHaystack = `${item.department || ''} ${getJobCategoryLabel(item.jobCategory, 'en')}`.toLowerCase();
        const needle = departmentFilter.split('(')[0].trim().toLowerCase();
        if (!deptHaystack.includes(needle)) return false;
      }

      if (lastDateFilter !== 'all') {
        const lastMs = parseDateMs(item.lastDate);
        if (lastDateFilter === 'announced' && lastMs === null) return false;
        if (lastDateFilter === 'open' && (lastMs === null || lastMs < now)) return false;
        if (
          lastDateFilter === 'expiring_7d' &&
          (lastMs === null || lastMs < now || lastMs - now > 7 * 24 * 3600_000)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [
    portalUpdates,
    activeSection,
    activeSectionMeta,
    searchQuery,
    qualificationFilter,
    districtFilter,
    departmentFilter,
    lastDateFilter,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredUpdates.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedUpdates = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredUpdates.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredUpdates, safePage]);

  const sectionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const sec of PORTAL_SECTIONS) {
      if (sec.id === 'latest-updates') {
        counts[sec.id] = portalUpdates.length;
      } else {
        const set = new Set(sec.categories);
        counts[sec.id] = portalUpdates.filter((n) => set.has(n.category)).length;
      }
    }
    return counts;
  }, [portalUpdates]);

  const directoryItems = useMemo(
    () => OFFICIAL_PORTAL_DIRECTORY.filter((item) => item.group === directoryGroup),
    [directoryGroup]
  );

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    qualificationFilter !== 'all' ||
    districtFilter !== 'all' ||
    departmentFilter !== 'all' ||
    lastDateFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setQualificationFilter('all');
    setDistrictFilter('all');
    setDepartmentFilter('all');
    setLastDateFilter('all');
    setPage(1);
  };

  const handleCardShare = async (item: NotificationRecord) => {
    const url = getNotificationCanonicalUrl(item);
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: item.title,
          text: `${item.title} — NEHA ENTERPRISE, LAUKAHA`,
          url,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setCopiedId(item.id);
        setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 2000);
      }
    } catch {
      // Ignore cancel
    }
  };

  const notAnnounced = lang === 'hi' ? 'घोषित नहीं' : 'Not Announced';
  const checkOfficial = lang === 'hi' ? 'आधिकारिक सूचना देखें' : 'Check Official Notice';

  return (
    <section
      id="job-education-update"
      aria-labelledby="portal-heading"
      className="relative border-y border-slate-200/80 bg-white py-14 sm:py-16 dark:border-cyan-500/15 dark:bg-[#050C1F]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Portal Header */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#1D4ED8] uppercase dark:text-cyan-300">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              <span>
                {lang === 'hi'
                  ? 'बिहार जॉब अलर्ट एवं शिक्षा लाइव अपडेट पोर्टल'
                  : 'Bihar Job Alert & Education Live Update Portal'}
              </span>
            </div>
            <h2
              id="portal-heading"
              className="mt-2 font-display text-2xl font-bold tracking-tight text-[#050C24] sm:text-3xl lg:text-[2.1rem] dark:text-white"
            >
              {lang === 'hi'
                ? 'जॉब व शिक्षा अपडेट — बिहार की सत्यापित सरकारी भर्ती और परीक्षा सूचनाएं'
                : 'JOB & EDUCATION UPDATE — Verified Bihar Recruitments & Academic Notices'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {activeSectionMeta.description[lang]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenAlertPreferences}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#0B1E4B] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] dark:bg-cyan-500/20 dark:text-cyan-100 dark:hover:bg-cyan-500/30"
            >
              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {lang === 'hi' ? 'फ्री अलर्ट सब्सक्राइब करें' : 'Subscribe to Live Alerts'}
              </span>
            </button>
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#1D4ED8] dark:border-cyan-500/25 dark:bg-[#08132B] dark:text-slate-200"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{lang === 'hi' ? 'रिफ्रेश' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* Latest Updates Ticker Strip (100% Honest — Verified Published Updates or Official Portal Quick Links) */}
        <div className="mt-6 flex flex-col gap-2 rounded-2xl border border-slate-200/90 bg-[#F4F8FF] px-4 py-3 sm:flex-row sm:items-center dark:border-cyan-500/20 dark:bg-[#08132B]">
          <div className="flex shrink-0 items-center gap-2 text-xs font-bold text-[#0B1E4B] dark:text-cyan-300">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            <span className="tracking-wide uppercase">
              {lang === 'hi' ? 'ताजा अपडेट टिकर' : 'Latest Updates'}
            </span>
          </div>
          <div className="flex min-w-0 flex-1 items-center gap-4 overflow-x-auto pb-0.5 text-xs">
            {portalUpdates.length > 0 ? (
              portalUpdates.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenNotification(item)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 font-medium text-slate-800 transition-colors hover:text-[#1D4ED8] dark:text-slate-200 dark:hover:text-cyan-300"
                >
                  <ArrowRight className="h-3 w-3 shrink-0 text-[#0891B2]" aria-hidden="true" />
                  <span className="max-w-[320px] truncate">{item.title}</span>
                  {item.lastDate && (
                    <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                      ({formatShortDate(item.lastDate)})
                    </span>
                  )}
                </button>
              ))
            ) : (
              <div className="flex items-center gap-4 text-slate-600 dark:text-slate-300">
                <span className="shrink-0">
                  {lang === 'hi'
                    ? 'आधिकारिक बिहार पोर्टल से सत्यापित सूचनाएं प्रकाशित होते ही यहाँ लाइव दिखेंगी:'
                    : 'Verified live notices appear here as soon as approved from official Bihar portals:'}
                </span>
                {OFFICIAL_PORTAL_DIRECTORY.slice(0, 6).map((dir) => (
                  <a
                    key={dir.id}
                    href={dir.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#1D4ED8] hover:underline dark:text-cyan-300"
                  >
                    <span>{dir.shortName}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 14 Section Navigation Bar */}
        <div
          role="tablist"
          aria-label={lang === 'hi' ? 'जॉब व शिक्षा श्रेणियां' : 'Job & Education Sections'}
          className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-2"
        >
          {PORTAL_SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            const count = sectionCounts[sec.id] || 0;
            return (
              <button
                key={sec.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => {
                  onSelectSection(sec.id);
                  setPage(1);
                }}
                className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border-[#0B1E4B] bg-[#0B1E4B] text-white dark:border-cyan-400/50 dark:bg-cyan-500/20 dark:text-cyan-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#1D4ED8]/40 hover:text-[#0B1E4B] dark:border-cyan-500/15 dark:bg-[#08132B] dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <span>{sec.label[lang]}</span>
                {count > 0 && (
                  <span
                    className={`font-mono-num text-[11px] ${
                      isActive ? 'text-cyan-200' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    ({count})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Search & Multi-Criteria Filter Panel */}
        <div className="mt-4 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-cyan-500/20 dark:bg-[#08132B]/70">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-12">
            {/* Keyword Search */}
            <div className="relative lg:col-span-4">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={
                  lang === 'hi'
                    ? 'BPSC, BSSC, BSEB, LNMU, पद या योग्यता खोजें...'
                    : 'Search BPSC, BSSC, BSEB, LNMU, post or keyword...'
                }
                className="h-10 w-full rounded-xl border border-slate-300 bg-white pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
              />
            </div>

            {/* Department / Board */}
            <div className="lg:col-span-2">
              <select
                aria-label={lang === 'hi' ? 'विभाग / बोर्ड' : 'Department / Board'}
                value={departmentFilter}
                onChange={(e) => {
                  setDepartmentFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-none dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-slate-100"
              >
                <option value="all">
                  {lang === 'hi' ? 'सभी विभाग / बोर्ड' : 'All Departments'}
                </option>
                {departmentOptions.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {/* Qualification */}
            <div className="lg:col-span-2">
              <select
                aria-label={lang === 'hi' ? 'योग्यता' : 'Qualification'}
                value={qualificationFilter}
                onChange={(e) => {
                  setQualificationFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-none dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-slate-100"
              >
                <option value="all">
                  {lang === 'hi' ? 'सभी योग्यताएं' : 'All Qualifications'}
                </option>
                {QUALIFICATION_OPTIONS.map((qOpt) => (
                  <option key={qOpt} value={qOpt}>
                    {qOpt}
                  </option>
                ))}
              </select>
            </div>

            {/* Bihar District (38 Districts + All Bihar / All India) */}
            <div className="lg:col-span-2">
              <select
                aria-label={lang === 'hi' ? 'बिहार जिला' : 'Bihar District'}
                value={districtFilter}
                onChange={(e) => {
                  setDistrictFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-none dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-slate-100"
              >
                <option value="all">
                  {lang === 'hi' ? 'सभी 38 बिहार जिले' : 'All 38 Bihar Districts'}
                </option>
                {BIHAR_DISTRICTS.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>

            {/* Last Date Filter */}
            <div className="lg:col-span-2">
              <select
                aria-label={lang === 'hi' ? 'अंतिम तिथि फिल्टर' : 'Last Date Filter'}
                value={lastDateFilter}
                onChange={(e) => {
                  setLastDateFilter(e.target.value as LastDateFilter);
                  setPage(1);
                }}
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs text-slate-800 focus:border-[#1D4ED8] focus:outline-none dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-slate-100"
              >
                <option value="all">
                  {lang === 'hi' ? 'अंतिम तिथि: सभी' : 'Last Date: Any'}
                </option>
                <option value="open">
                  {lang === 'hi' ? 'आवेदन खुले हैं' : 'Open Applications'}
                </option>
                <option value="expiring_7d">
                  {lang === 'hi' ? '7 दिन में समाप्त' : 'Expiring in 7 Days'}
                </option>
                <option value="announced">
                  {lang === 'hi' ? 'तिथि घोषित' : 'Date Announced'}
                </option>
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5 text-[#0891B2]" aria-hidden="true" />
              <span>
                {lang === 'hi'
                  ? `${activeSectionMeta.label.hi} में ${filteredUpdates.length} सत्यापित अपडेट`
                  : `${filteredUpdates.length} verified update${filteredUpdates.length === 1 ? '' : 's'} in ${activeSectionMeta.label.en}`}
              </span>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#1D4ED8] hover:underline dark:text-cyan-300"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>{lang === 'hi' ? 'फिल्टर रीसेट करें' : 'Reset Filters'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Important Notifications Spotlight (Only when real verified highlights exist) */}
        {activeSection === 'latest-updates' && !hasActiveFilters && importantUpdates.length > 0 && (
          <div className="mt-6 rounded-2xl border border-amber-300/70 bg-amber-50/50 p-4 dark:border-amber-500/30 dark:bg-amber-950/20">
            <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-amber-900 uppercase dark:text-amber-300">
              <Star className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {lang === 'hi'
                  ? 'महत्वपूर्ण सूचनाएं व शीघ्र समाप्त होने वाले फॉर्म'
                  : 'Important Notifications & Priority Deadlines'}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              {importantUpdates.map((item) => {
                const fresh = getFreshnessStatus(item);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenNotification(item)}
                    className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-amber-200/90 bg-white p-3.5 text-left transition-colors hover:border-[#1D4ED8] dark:border-amber-500/20 dark:bg-[#08132B]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold text-[#1D4ED8] dark:text-cyan-300">
                        {getNotificationCategoryLabel(item.category, lang)}
                        {item.department ? ` · ${item.department}` : ''}
                      </p>
                      <h3 className="mt-0.5 line-clamp-2 font-display text-sm font-bold text-[#050C24] dark:text-white">
                        {item.title}
                      </h3>
                    </div>
                    <div className="shrink-0 text-right">
                      {fresh.isExpiringSoon && fresh.daysLeft !== null && (
                        <span className="block font-mono-num text-[11px] font-bold text-red-600 dark:text-red-400">
                          {fresh.daysLeft === 0
                            ? lang === 'hi'
                              ? 'आज अंतिम दिन'
                              : 'Ends Today'
                            : lang === 'hi'
                              ? `${fresh.daysLeft} दिन शेष`
                              : `${fresh.daysLeft}d left`}
                        </span>
                      )}
                      <span className="mt-0.5 block font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                        {item.lastDate ? formatShortDate(item.lastDate) : notAnnounced}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Verified Updates Cards Grid */}
        <div className="mt-6">
          {paginatedUpdates.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F4F8FF]/60 p-8 text-center dark:border-cyan-500/25 dark:bg-[#08132B]/50">
              <ShieldCheck
                className="mx-auto h-8 w-8 text-[#0891B2] dark:text-cyan-300"
                aria-hidden="true"
              />
              <h3 className="mt-3 font-display text-base font-bold text-[#050C24] dark:text-white">
                {hasActiveFilters
                  ? lang === 'hi'
                    ? 'आपके फिल्टर से मेल खाता कोई सत्यापित अपडेट नहीं मिला'
                    : 'No verified updates match your selected filters'
                  : lang === 'hi'
                    ? `${activeSectionMeta.label.hi} में अभी कोई लाइव अपडेट प्रकाशित नहीं है`
                    : `No live verified updates published in ${activeSectionMeta.label.en} yet`}
              </h3>
              <p className="mx-auto mt-1.5 max-w-xl text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {lang === 'hi'
                  ? 'NEHA ENTERPRISE केवल सत्यापित आधिकारिक स्रोतों (BPSC, BSSC, CSBC, BSEB, LNMU आदि) से प्राप्त जानकारी ही प्रकाशित करता है — कोई काल्पनिक या अपुष्ट सूचना नहीं दिखाई जाती। नीचे दिए आधिकारिक बिहार पोर्टल डायरेक्टरी से तुरंत जाँचें या फ्री अलर्ट के लिए सब्सक्राइब करें।'
                  : 'NEHA ENTERPRISE publishes strictly verified information from official Bihar & Central portals — never unverified or placeholder notices. Use the verified Official Portal Directory below or subscribe to receive instant alerts as soon as new notices are verified.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:border-[#1D4ED8] dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-slate-200"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{lang === 'hi' ? 'फिल्टर हटाएं' : 'Clear Filters'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenAlertPreferences}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#0B1E4B] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8] dark:bg-cyan-500/20 dark:text-cyan-100"
                >
                  <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'लाइव अलर्ट चालू करें' : 'Enable Live Alerts'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onBookFormHelp('online-form')}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#1D4ED8]/30 bg-white px-4 text-xs font-semibold text-[#1D4ED8] hover:bg-blue-50 dark:border-cyan-500/30 dark:bg-[#050C24] dark:text-cyan-300"
                >
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {lang === 'hi'
                      ? 'फॉर्म भरने की सहायता बुक करें'
                      : 'Book Online Form Assistance'}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {paginatedUpdates.map((item) => {
                  const fresh = getFreshnessStatus(item);
                  const catLabel = getNotificationCategoryLabel(item.category, lang);
                  const safePdf = isSafeHttpOrInternalPdfUrl(item.officialPdfUrl)
                    ? item.officialPdfUrl
                    : undefined;
                  const safeApply = isSafeHttpOrInternalPdfUrl(item.applicationUrl)
                    ? item.applicationUrl
                    : undefined;
                  const safeAdmitResult = isSafeHttpOrInternalPdfUrl(item.admitCardResultUrl)
                    ? item.admitCardResultUrl
                    : undefined;
                  const safeSource = isSafeHttpOrInternalPdfUrl(item.officialSourceUrl)
                    ? item.officialSourceUrl
                    : undefined;

                  const waText = `NEHA ENTERPRISE, LAUKAHA — ${item.title}${
                    item.department ? `\nOrg: ${item.department}` : ''
                  }${item.lastDate ? `\nLast Date: ${item.lastDate}` : ''}\nDetails: ${getNotificationCanonicalUrl(
                    item
                  )}`;

                  return (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 transition-colors hover:border-[#1D4ED8]/50 dark:border-cyan-500/20 dark:bg-[#08132B] dark:hover:border-cyan-400/45"
                    >
                      <div>
                        {/* Clean Typographic Status Line (Zero Pill Clutter) */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold text-[#1D4ED8] dark:text-cyan-300">
                            {catLabel}
                          </span>
                          <div className="flex items-center gap-2 font-mono-num font-bold uppercase">
                            {fresh.isNew && (
                              <span className="text-emerald-700 dark:text-emerald-300">
                                {lang === 'hi' ? 'नया' : 'NEW'}
                              </span>
                            )}
                            {fresh.isUpdated && (
                              <span className="text-blue-700 dark:text-sky-300">
                                {lang === 'hi' ? 'अपडेट' : 'UPDATED'}
                              </span>
                            )}
                            {fresh.isExpiringSoon && (
                              <span className="text-red-600 dark:text-red-400">
                                {lang === 'hi' ? 'अंतिम तिथि नजदीक' : 'EXPIRING SOON'}
                              </span>
                            )}
                          </div>
                        </div>

                        <h3 className="mt-2 font-display text-base font-bold leading-snug text-[#050C24] dark:text-white">
                          <button
                            type="button"
                            onClick={() => onOpenNotification(item)}
                            className="cursor-pointer text-left hover:text-[#1D4ED8] dark:hover:text-cyan-300"
                          >
                            {item.title}
                          </button>
                        </h3>

                        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                          <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                          <span className="truncate">{item.department || checkOfficial}</span>
                        </p>

                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {item.description}
                        </p>

                        {/* Structured Key Metadata */}
                        <dl className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-slate-100 pt-3 text-[11px] dark:border-cyan-500/15">
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">
                              {lang === 'hi' ? 'अंतिम तिथि' : 'Last Date'}
                            </dt>
                            <dd className="font-mono-num mt-0.5 font-semibold text-[#050C24] dark:text-white">
                              {formatShortDate(item.lastDate, notAnnounced)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">
                              {lang === 'hi' ? 'कुल पद' : 'Vacancies'}
                            </dt>
                            <dd className="mt-0.5 truncate font-semibold text-[#050C24] dark:text-white">
                              {item.vacancyInfo || notAnnounced}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">
                              {lang === 'hi' ? 'योग्यता' : 'Qualification'}
                            </dt>
                            <dd className="mt-0.5 truncate font-semibold text-slate-700 dark:text-slate-200">
                              {item.qualification || checkOfficial}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-500 dark:text-slate-400">
                              {lang === 'hi' ? 'जिला / क्षेत्र' : 'District'}
                            </dt>
                            <dd className="mt-0.5 flex items-center gap-1 truncate font-semibold text-slate-700 dark:text-slate-200">
                              <MapPin className="h-3 w-3 shrink-0 text-[#0891B2]" aria-hidden="true" />
                              <span className="truncate">
                                {item.district || (lang === 'hi' ? 'संपूर्ण बिहार' : 'All Bihar')}
                              </span>
                            </dd>
                          </div>
                        </dl>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3.5 dark:border-cyan-500/15">
                        <button
                          type="button"
                          onClick={() => onOpenNotification(item)}
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[#0B1E4B] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-[#1D4ED8] dark:bg-cyan-500/20 dark:text-cyan-100"
                        >
                          <span>{lang === 'hi' ? 'पूरा विवरण' : 'Full Details'}</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </button>

                        {safeApply && (
                          <a
                            href={safeApply}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 text-[11px] font-semibold text-[#1D4ED8] hover:bg-blue-100 dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-300"
                          >
                            <span>{lang === 'hi' ? 'आवेदन' : 'Apply'}</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        )}

                        {safeAdmitResult && (
                          <a
                            href={safeAdmitResult}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-cyan-200 bg-cyan-50 px-2.5 text-[11px] font-semibold text-[#0E7490] hover:bg-cyan-100 dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-200"
                          >
                            <Download className="h-3 w-3" aria-hidden="true" />
                            <span>{lang === 'hi' ? 'डाउनलोड' : 'Download'}</span>
                          </a>
                        )}

                        {safePdf && (
                          <a
                            href={safePdf}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Official PDF"
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2 text-[11px] font-semibold text-slate-700 hover:border-[#1D4ED8] dark:border-cyan-500/20 dark:text-slate-200"
                          >
                            <FileText className="h-3 w-3 text-red-600 dark:text-red-400" aria-hidden="true" />
                            <span>PDF</span>
                          </a>
                        )}

                        {!safeApply && !safePdf && safeSource && (
                          <a
                            href={safeSource}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-[11px] font-semibold text-[#1D4ED8] hover:border-[#1D4ED8] dark:border-cyan-500/20 dark:text-cyan-300"
                          >
                            <Globe className="h-3 w-3" aria-hidden="true" />
                            <span>{lang === 'hi' ? 'पोर्टल' : 'Official'}</span>
                          </a>
                        )}

                        <div className="ml-auto flex items-center gap-1">
                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(waText)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Share on WhatsApp"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/25 dark:text-emerald-300 dark:hover:bg-emerald-500/10"
                          >
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                          <button
                            type="button"
                            onClick={() => void handleCardShare(item)}
                            aria-label={copiedId === item.id ? 'Copied' : 'Share link'}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-cyan-500/20 dark:text-slate-300"
                          >
                            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-between border-t border-slate-200/80 pt-4 dark:border-cyan-500/15">
                  <p className="font-mono-num text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'hi'
                      ? `पृष्ठ ${safePage} / ${totalPages}`
                      : `Page ${safePage} of ${totalPages}`}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-45 dark:border-cyan-500/25 dark:bg-[#08132B] dark:text-slate-200"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{lang === 'hi' ? 'पिछला' : 'Previous'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-45 dark:border-cyan-500/25 dark:bg-[#08132B] dark:text-slate-200"
                    >
                      <span>{lang === 'hi' ? 'अगला' : 'Next'}</span>
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Verified Bihar Boards, State Universities & Official Portals Directory */}
        <div className="mt-12 rounded-2xl border border-slate-200/90 bg-[#F4F8FF]/70 p-5 sm:p-6 dark:border-cyan-500/20 dark:bg-[#08132B]/75">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#050C24] sm:text-lg dark:text-white">
                <BookOpen className="h-4 w-4 text-[#0891B2] dark:text-cyan-300" aria-hidden="true" />
                <span>
                  {lang === 'hi'
                    ? 'आधिकारिक बिहार भर्ती बोर्ड, विश्वविद्यालय एवं छात्रवृत्ति पोर्टल डायरेक्टरी'
                    : 'Verified Bihar Recruitment Boards, State Universities & Education Portals'}
                </span>
              </h3>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {lang === 'hi'
                  ? 'सत्यापित सरकारी व विश्वविद्यालय वेबसाइटों के सीधे लिंक — फॉर्म भरने में सहायता के लिए NEHA ENTERPRISE, लौकहा से संपर्क करें।'
                  : 'Direct links to official Bihar & Central portals. Need assisted form filling or document scanning? Visit NEHA ENTERPRISE, Laukaha.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onBookFormHelp('online-form')}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-4 text-xs font-semibold text-white shadow-sm hover:opacity-95"
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {lang === 'hi' ? 'फॉर्म भरवाने हेतु अपॉइंटमेंट' : 'Get Form Filling Help'}
              </span>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {DIRECTORY_GROUPS.map((grp) => {
              const active = directoryGroup === grp.id;
              return (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => setDirectoryGroup(grp.id)}
                  className={`h-8 cursor-pointer rounded-lg border px-3 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#1D4ED8]/50 dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-slate-300'
                  }`}
                >
                  {lang === 'hi' ? grp.labelHi : grp.labelEn}
                </button>
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {directoryItems.map((portal) => (
              <a
                key={portal.id}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-3.5 transition-colors hover:border-[#1D4ED8] dark:border-cyan-500/15 dark:bg-[#050C24] dark:hover:border-cyan-400/50"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-display text-xs font-bold text-[#050C24] group-hover:text-[#1D4ED8] dark:text-white dark:group-hover:text-cyan-300">
                      {portal.name}
                    </span>
                    <ExternalLink
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-[#1D4ED8] dark:group-hover:text-cyan-300"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                    {portal.description[lang]}
                  </p>
                </div>
                <span className="mt-2.5 font-mono-num truncate text-[11px] font-medium text-[#0891B2] dark:text-cyan-300/90">
                  {portal.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
