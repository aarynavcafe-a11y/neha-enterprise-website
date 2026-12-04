import React, { useState } from 'react';
import {
  Briefcase,
  Calendar,
  Check,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Globe,
  MapPin,
  MessageCircle,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { Language, NotificationRecord } from '../types.ts';
import {
  getJobCategoryLabel,
  getNotificationCategoryLabel,
} from '../data/notificationCatalog';
import { getNotificationCanonicalUrl, isSafeHttpOrInternalPdfUrl } from '../utils/seo';

interface NotificationDetailModalProps {
  lang: Language;
  notification: NotificationRecord | null;
  onClose: () => void;
  onBookHelp: (serviceId?: string) => void;
}

function formatDateDisplay(raw?: string, fallback?: string): string {
  if (!raw || !raw.trim()) return fallback || 'Not Announced';
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    const parsed = new Date(trimmed.length === 10 ? `${trimmed}T00:00:00` : trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    }
  }
  return trimmed;
}

export const NotificationDetailModal: React.FC<NotificationDetailModalProps> = ({
  lang,
  notification,
  onClose,
  onBookHelp,
}) => {
  const [copied, setCopied] = useState(false);

  if (!notification) return null;

  const notAnnounced = lang === 'hi' ? 'घोषित नहीं (Not Announced)' : 'Not Announced';
  const checkOfficial =
    lang === 'hi' ? 'आधिकारिक सूचना देखें' : 'Check Official Notification';

  const canonicalUrl = getNotificationCanonicalUrl(notification);
  const categoryLabel = getNotificationCategoryLabel(notification.category, lang);
  const jobCatLabel = getJobCategoryLabel(notification.jobCategory, lang);

  const safeOfficialUrl = isSafeHttpOrInternalPdfUrl(notification.officialSourceUrl)
    ? notification.officialSourceUrl
    : undefined;
  const safePdfUrl = isSafeHttpOrInternalPdfUrl(notification.officialPdfUrl)
    ? notification.officialPdfUrl
    : undefined;
  const safeApplyUrl = isSafeHttpOrInternalPdfUrl(notification.applicationUrl)
    ? notification.applicationUrl
    : undefined;
  const safeAdmitResultUrl = isSafeHttpOrInternalPdfUrl(notification.admitCardResultUrl)
    ? notification.admitCardResultUrl
    : undefined;

  const whatsappText = [
    `NEHA ENTERPRISE, LAUKAHA — ${notification.title}`,
    notification.department ? `Department: ${notification.department}` : '',
    notification.vacancyInfo ? `Vacancies: ${notification.vacancyInfo}` : '',
    notification.lastDate ? `Last Date: ${notification.lastDate}` : '',
    `Details: ${canonicalUrl}`,
    safeOfficialUrl ? `Official Link: ${safeOfficialUrl}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const handleShare = async () => {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: notification.title,
          text: `${notification.title} — NEHA ENTERPRISE, LAUKAHA`,
          url: canonicalUrl,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(canonicalUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      // User cancelled share sheet
    }
  };

  const rows: Array<{ label: string; value: string; mono?: boolean }> = [
    {
      label: lang === 'hi' ? 'विभाग / संस्थान' : 'Department / Organization',
      value: notification.department || checkOfficial,
    },
    {
      label: lang === 'hi' ? 'श्रेणी' : 'Category',
      value: jobCatLabel ? `${categoryLabel} · ${jobCatLabel}` : categoryLabel,
    },
    {
      label: lang === 'hi' ? 'जिला / क्षेत्र' : 'District / Scope',
      value: notification.district || (lang === 'hi' ? 'संपूर्ण बिहार' : 'All Bihar'),
    },
    {
      label: lang === 'hi' ? 'प्रकाशन तिथि' : 'Published Date',
      value: formatDateDisplay(
        notification.publishedAt || notification.publishDate || notification.createdAt,
        notAnnounced
      ),
      mono: true,
    },
    {
      label: lang === 'hi' ? 'अंतिम अपडेट' : 'Last Updated Date',
      value: formatDateDisplay(notification.updatedAt, notAnnounced),
      mono: true,
    },
    {
      label: lang === 'hi' ? 'आवेदन प्रारंभ तिथि' : 'Application Start Date',
      value: formatDateDisplay(notification.applicationStartDate, notAnnounced),
      mono: true,
    },
    {
      label: lang === 'hi' ? 'आवेदन अंतिम तिथि' : 'Last Date',
      value: formatDateDisplay(notification.lastDate, notAnnounced),
      mono: true,
    },
    {
      label: lang === 'hi' ? 'परीक्षा तिथि' : 'Exam Date',
      value: notification.examDate || notAnnounced,
      mono: true,
    },
    {
      label: lang === 'hi' ? 'कुल पद (रिक्तियां)' : 'Total Vacancies',
      value: notification.vacancyInfo || notAnnounced,
    },
    {
      label: lang === 'hi' ? 'शैक्षणिक योग्यता' : 'Qualification',
      value: notification.qualification || checkOfficial,
    },
    {
      label: lang === 'hi' ? 'पात्रता' : 'Eligibility',
      value: notification.eligibility || checkOfficial,
    },
    {
      label: lang === 'hi' ? 'आयु सीमा' : 'Age Limit',
      value: notification.ageLimit || checkOfficial,
    },
    {
      label: lang === 'hi' ? 'आवेदन शुल्क' : 'Application Fee',
      value: notification.applicationFee || checkOfficial,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="notif-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <article className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-cyan-500/25 dark:bg-[#08132B]">
        {/* Header */}
        <header className="flex items-start justify-between gap-3 border-b border-slate-200/90 bg-[#0B1E4B] px-5 py-4 text-white dark:border-cyan-500/20">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold text-cyan-300">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {lang === 'hi' ? 'सत्यापित आधिकारिक अपडेट' : 'Verified Official Update'}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span>{categoryLabel}</span>
              {notification.district && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    {notification.district}
                  </span>
                </>
              )}
            </div>
            <h2
              id="notif-detail-title"
              className="mt-1.5 font-display text-lg font-bold leading-snug text-white sm:text-xl"
            >
              {notification.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'hi' ? 'बंद करें' : 'Close details'}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* Summary Description */}
          <div className="rounded-xl border border-slate-200/90 bg-[#F4F8FF]/80 p-4 dark:border-cyan-500/15 dark:bg-[#050C24]">
            <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {notification.description}
            </p>
          </div>

          {/* Complete Structured Specification Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200/90 dark:border-cyan-500/20">
            <div className="border-b border-slate-200/90 bg-slate-50 px-4 py-2.5 dark:border-cyan-500/15 dark:bg-[#050C24]">
              <h3 className="font-display text-xs font-bold tracking-wide text-[#050C24] uppercase dark:text-cyan-200">
                {lang === 'hi'
                  ? 'पूर्ण अधिसूचना विवरण (आधिकारिक जानकारी)'
                  : 'Complete Notification Details'}
              </h3>
            </div>
            <dl className="divide-y divide-slate-200/75 text-xs sm:grid sm:grid-cols-2 sm:divide-y-0 dark:divide-cyan-500/15">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className="border-b border-slate-100 px-4 py-2.5 sm:odd:border-r dark:border-cyan-500/10"
                >
                  <dt className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {row.label}
                  </dt>
                  <dd
                    className={`mt-0.5 text-xs font-semibold text-[#050C24] dark:text-white ${
                      row.mono ? 'font-mono-num' : ''
                    }`}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Important Dates & Instructions */}
          {(notification.importantDates || notification.importantInstructions) && (
            <div className="space-y-3 rounded-xl border border-slate-200/90 bg-white p-4 dark:border-cyan-500/20 dark:bg-[#060F24]">
              {notification.importantDates && (
                <div>
                  <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#050C24] dark:text-cyan-200">
                    <Calendar className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-cyan-300" aria-hidden="true" />
                    <span>{lang === 'hi' ? 'महत्वपूर्ण तिथियां' : 'Important Dates'}</span>
                  </h4>
                  <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {notification.importantDates}
                  </p>
                </div>
              )}
              {notification.importantInstructions && (
                <div className={notification.importantDates ? 'border-t border-slate-100 pt-3 dark:border-cyan-500/10' : ''}>
                  <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#050C24] dark:text-cyan-200">
                    <Clock className="h-3.5 w-3.5 text-[#0891B2] dark:text-cyan-300" aria-hidden="true" />
                    <span>{lang === 'hi' ? 'महत्वपूर्ण निर्देश' : 'Important Instructions'}</span>
                  </h4>
                  <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {notification.importantInstructions}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Official Links & Downloads */}
          <div className="space-y-2.5">
            <h3 className="font-display text-xs font-bold tracking-wide text-slate-600 uppercase dark:text-slate-300">
              {lang === 'hi' ? 'आधिकारिक लिंक व डाउनलोड' : 'Official Links & Downloads'}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              {safeApplyUrl && (
                <a
                  href={safeApplyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                >
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'ऑनलाइन आवेदन करें' : 'Apply Online'}</span>
                  <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
                </a>
              )}
              {safeAdmitResultUrl && (
                <a
                  href={safeAdmitResultUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0891B2] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0E7490]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {lang === 'hi'
                      ? 'एडमिट कार्ड / रिजल्ट डाउनलोड'
                      : 'Download Admit Card / Result'}
                  </span>
                </a>
              )}
              {safePdfUrl && (
                <a
                  href={safePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-[#050C24] transition-colors hover:border-[#1D4ED8] dark:border-cyan-500/30 dark:bg-[#050C24] dark:text-white"
                >
                  <FileText className="h-3.5 w-3.5 text-red-600 dark:text-red-400" aria-hidden="true" />
                  <span>
                    {notification.uploadedPdfName
                      ? `${lang === 'hi' ? 'आधिकारिक PDF' : 'Official PDF'} (${notification.uploadedPdfName})`
                      : lang === 'hi'
                        ? 'आधिकारिक अधिसूचना PDF'
                        : 'Official Notification PDF'}
                  </span>
                </a>
              )}
              {safeOfficialUrl && (
                <a
                  href={safeOfficialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-[#1D4ED8] transition-colors hover:border-[#1D4ED8] dark:border-cyan-500/30 dark:bg-[#050C24] dark:text-cyan-300"
                >
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'आधिकारिक वेबसाइट' : 'Official Website'}</span>
                  <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
                </a>
              )}
            </div>
            {!safeApplyUrl && !safeAdmitResultUrl && !safePdfUrl && !safeOfficialUrl && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'hi'
                  ? 'आधिकारिक लिंक अभी घोषित नहीं हुआ है — नवीनतम पुष्टि के लिए आधिकारिक पोर्टल देखें।'
                  : 'Direct official links are not announced yet — please check the official portal.'}
              </p>
            )}
          </div>

          {/* Disclaimer */}
          <p className="border-t border-slate-200/80 pt-3 text-[11px] leading-relaxed text-slate-500 dark:border-cyan-500/15 dark:text-slate-400">
            {lang === 'hi'
              ? 'अस्वीकरण: सभी जानकारी आधिकारिक पोर्टल/अधिसूचना के आधार पर प्रकाशित की जाती है। आवेदन से पहले आधिकारिक PDF अवश्य सत्यापित करें।'
              : 'Verification Notice: Information is published from verified official portals. Candidates are advised to confirm final dates and eligibility in the official notification PDF before applying.'}
          </p>
        </div>

        {/* Footer Actions: Share, WhatsApp, and NEHA ENTERPRISE Assisted Form Filling */}
        <footer className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200/90 bg-slate-50 px-5 py-3.5 dark:border-cyan-500/20 dark:bg-[#050C24]">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'hi' ? 'व्हाट्सएप शेयर' : 'WhatsApp Share'}</span>
            </a>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-[#1D4ED8] dark:border-cyan-500/25 dark:bg-[#08132B] dark:text-slate-200"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'लिंक कॉपी हुआ' : 'Link Copied'}</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'शेयर करें' : 'Share'}</span>
                </>
              )}
            </button>
          </div>
          <button
            type="button"
            onClick={() => onBookHelp(notification.serviceId || 'online-form')}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-4 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
          >
            <span>
              {lang === 'hi'
                ? 'NEHA ENTERPRISE से फॉर्म भरवाएं'
                : 'Apply Help at NEHA ENTERPRISE'}
            </span>
          </button>
        </footer>
      </article>
    </div>
  );
};
