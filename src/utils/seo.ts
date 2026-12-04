import type { Language, NotificationCategoryId, NotificationRecord, PortalSectionId } from '../types.ts';
import { PORTAL_SECTIONS, getNotificationCategoryLabel } from '../data/notificationCatalog';

const SITE_ORIGIN = 'https://nehaenterpriselkh.in';
const DEFAULT_TITLE =
  'NEHA ENTERPRISE, LAUKAHA — Trusted Digital Technology & Public Service Platform';
const DEFAULT_DESCRIPTION =
  'NEHA ENTERPRISE, LAUKAHA (Est. 02 October 2005) — Bihar Job Alert & Education Live Update Portal, Online Government Services, PAN & Taxation, Bihar Land Records, Printing & Doorstep IT Support.';

const JOB_POSTING_CATEGORIES = new Set<NotificationCategoryId>([
  'govt_job',
  'bihar_govt',
  'central_govt',
  'private_job',
  'exam_recruitment',
  'online_form',
  'employment_news',
]);

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url: string): void {
  if (typeof document === 'undefined') return;
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function setDynamicJsonLd(payload: Record<string, unknown> | null): void {
  if (typeof document === 'undefined') return;
  const scriptId = 'neha-dynamic-jsonld';
  const existing = document.getElementById(scriptId);
  if (!payload) {
    if (existing) existing.remove();
    return;
  }
  const script = existing || document.createElement('script');
  script.id = scriptId;
  script.setAttribute('type', 'application/ld+json');
  script.textContent = JSON.stringify(payload);
  if (!existing) {
    document.head.appendChild(script);
  }
}

export function isJobPostingCategory(category: NotificationCategoryId): boolean {
  return JOB_POSTING_CATEGORIES.has(category);
}

export function getNotificationCanonicalUrl(item: NotificationRecord): string {
  const slug = item.slug || item.id;
  return `${SITE_ORIGIN}/update/${encodeURIComponent(slug)}`;
}

export function getSectionCanonicalUrl(sectionId: PortalSectionId): string {
  return `${SITE_ORIGIN}/job-education-update/${sectionId}`;
}

export function applySeoForPortalView(params: {
  lang: Language;
  activeNotification: NotificationRecord | null;
  activeSection: PortalSectionId | null;
}): void {
  if (typeof document === 'undefined') return;

  const { lang, activeNotification, activeSection } = params;

  // 1. Verified Single Notification Detail Page (JobPosting or Article JSON-LD)
  if (
    activeNotification &&
    activeNotification.status === 'published' &&
    activeNotification.verificationStatus === 'verified'
  ) {
    const catLabel = getNotificationCategoryLabel(activeNotification.category, lang);
    const title = `${activeNotification.title} | ${catLabel} — NEHA ENTERPRISE, LAUKAHA`;
    const descParts = [
      activeNotification.department ? `${activeNotification.department}.` : '',
      activeNotification.description.slice(0, 145),
      activeNotification.lastDate ? `Last Date: ${activeNotification.lastDate}.` : '',
    ].filter(Boolean);
    const description = descParts.join(' ').slice(0, 160);
    const canonical = getNotificationCanonicalUrl(activeNotification);

    document.title = title;
    upsertMetaTag('name', 'description', description);
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonical);
    upsertMetaTag('property', 'og:type', 'article');
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertCanonical(canonical);

    const datePosted = (
      activeNotification.publishedAt ||
      activeNotification.publishDate ||
      activeNotification.createdAt
    ).slice(0, 10);

    if (isJobPostingCategory(activeNotification.category)) {
      const jobSchema: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: activeNotification.title,
        description: activeNotification.description,
        datePosted,
        hiringOrganization: {
          '@type': 'Organization',
          name: activeNotification.department || 'Government of Bihar / Official Recruitment Board',
          ...(activeNotification.officialSourceUrl
            ? { sameAs: activeNotification.officialSourceUrl }
            : {}),
        },
        jobLocation: {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            addressLocality:
              activeNotification.district &&
              activeNotification.district !== 'All Bihar' &&
              activeNotification.district !== 'All India'
                ? activeNotification.district
                : 'Bihar',
            addressRegion: 'Bihar',
            addressCountry: 'IN',
          },
        },
        url: canonical,
      };
      if (activeNotification.lastDate) {
        jobSchema.validThrough = activeNotification.lastDate;
      }
      if (activeNotification.qualification) {
        jobSchema.qualifications = activeNotification.qualification;
      }
      setDynamicJsonLd(jobSchema);
    } else {
      const articleSchema: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: activeNotification.title,
        description,
        datePublished: activeNotification.publishedAt || activeNotification.createdAt,
        dateModified: activeNotification.updatedAt,
        inLanguage: lang === 'hi' ? 'hi-IN' : 'en-IN',
        author: {
          '@type': 'Organization',
          name: 'NEHA ENTERPRISE, LAUKAHA',
          url: SITE_ORIGIN,
        },
        publisher: {
          '@type': 'Organization',
          name: 'NEHA ENTERPRISE, LAUKAHA',
          url: SITE_ORIGIN,
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonical,
        },
      };
      setDynamicJsonLd(articleSchema);
    }
    return;
  }

  // 2. Job & Education Update Section Page
  if (activeSection) {
    const meta = PORTAL_SECTIONS.find((s) => s.id === activeSection);
    const sectionName = meta ? meta.label.en : 'Bihar Job & Education Updates';
    const title = `${sectionName} Bihar — Job & Education Update Portal | NEHA ENTERPRISE, LAUKAHA`;
    const description = meta
      ? `${meta.description.en} Verified live updates for Bihar by NEHA ENTERPRISE, Laukaha, Madhubani.`
      : DEFAULT_DESCRIPTION;
    const canonical = getSectionCanonicalUrl(activeSection);

    document.title = title;
    upsertMetaTag('name', 'description', description.slice(0, 160));
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description.slice(0, 160));
    upsertMetaTag('property', 'og:url', canonical);
    upsertMetaTag('property', 'og:type', 'website');
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description.slice(0, 160));
    upsertCanonical(canonical);
    setDynamicJsonLd(null);
    return;
  }

  // 3. Default Homepage SEO
  document.title = DEFAULT_TITLE;
  upsertMetaTag('name', 'description', DEFAULT_DESCRIPTION);
  upsertMetaTag('property', 'og:title', DEFAULT_TITLE);
  upsertMetaTag('property', 'og:description', DEFAULT_DESCRIPTION);
  upsertMetaTag('property', 'og:url', SITE_ORIGIN);
  upsertMetaTag('property', 'og:type', 'website');
  upsertMetaTag('name', 'twitter:title', DEFAULT_TITLE);
  upsertMetaTag('name', 'twitter:description', DEFAULT_DESCRIPTION);
  upsertCanonical(SITE_ORIGIN);
  setDynamicJsonLd(null);
}

export function isSafeHttpOrInternalPdfUrl(url?: string): boolean {
  if (!url) return false;
  if (/^\/api\/public\/notifications\/pdf\/pdf-[a-f0-9-]{8,36}\.pdf$/i.test(url)) {
    return true;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
