import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import nodemailer from 'nodemailer';
import express from 'express';
import type { Express, Request, Response, NextFunction } from 'express';
import type {
  AdminNotificationDashboardData,
  CustomerNotificationPreferenceRecord,
  JobAlertCategoryId,
  NotificationCampaignRecord,
  NotificationCategoryId,
  NotificationCategoryMeta,
  NotificationChannelConfigStatus,
  NotificationDeliveryLogRecord,
  NotificationRecord,
  NotificationSourceRecord,
  NotificationSourceType,
  NotificationStatus,
  NotificationSubscriptionRecord,
  NotificationVerificationStatus,
  PushPermissionState,
} from './server/types.d.ts';
import {
  ALL_NOTIFICATION_CATEGORY_IDS,
  DEFAULT_CUSTOMER_CATEGORIES,
  JOB_ALERT_CATEGORIES,
  NOTIFICATION_CATEGORIES,
  createInitialNotificationSources,
} from './server/catalog.mjs';

interface NotificationStoreFile {
  version: 1;
  notifications: NotificationRecord[];
  sources: NotificationSourceRecord[];
  subscriptions: NotificationSubscriptionRecord[];
  preferences: CustomerNotificationPreferenceRecord[];
  deliveryLogs: NotificationDeliveryLogRecord[];
  campaigns: NotificationCampaignRecord[];
  categoryOverrides?: Record<string, boolean>;
}

export interface AdminAuthedRequest extends Request {
  adminActor?: string;
}

const VALID_JOB_CATEGORY_IDS = new Set<string>(JOB_ALERT_CATEGORIES.map((j) => j.id));
const VALID_CATEGORY_IDS = new Set<string>(ALL_NOTIFICATION_CATEGORY_IDS);
const VALID_SOURCE_TYPES = new Set<NotificationSourceType>([
  'rss_feed',
  'authorized_api',
  'official_portal',
  'university_feed',
]);
const VALID_PUSH_PERMISSIONS = new Set<PushPermissionState>([
  'default',
  'granted',
  'denied',
  'unsupported',
]);

// Official Indian government, exam board, and university domains permitted for server-side fetching
const PERMITTED_OFFICIAL_HOST_SUFFIXES = [
  '.gov.in',
  '.nic.in',
  '.ac.in',
  '.edu.in',
  'ibps.in',
  'sbi.co.in',
  'biharcetbed-lnmu.in',
  'secondary.biharboardonline.com',
  'biharboardonline.com',
  'rrbcdg.gov.in',
  'rrbpatna.gov.in',
  'bpsc.bihar.gov.in',
  'bssc.bihar.gov.in',
  'btsc.bihar.gov.in',
  'csbc.bihar.gov.in',
  'bpssc.bihar.gov.in',
  'bceceboard.bihar.gov.in',
  'biharboardonline.bihar.gov.in',
  'state.bihar.gov.in',
  'ssc.gov.in',
  'upsc.gov.in',
  'pib.gov.in',
  'lnmu.ac.in',
  'brabu.ac.in',
  'pup.ac.in',
  'ppup.ac.in',
  'magadhuniversity.ac.in',
  'vksu.ac.in',
  'mungeruniversity.ac.in',
  'purneauniversity.ac.in',
  'bnmu.ac.in',
  'scholarships.gov.in',
  'pmsonline.bih.nic.in',
  'employmentnews.gov.in',
  'indiapostgdsonline.gov.in',
];

const INTERNAL_PDF_URL_REGEX = /^\/api\/public\/notifications\/pdf\/pdf-[a-f0-9-]{8,36}\.pdf$/i;
const SAFE_PDF_FILENAME_REGEX = /^pdf-[a-f0-9-]{8,36}\.pdf$/i;
const MAX_PDF_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function makeNotificationSlug(title: string, id: string): string {
  const base = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 72)
    .replace(/^-|-$/g, '');
  const shortId = id.replace(/[^a-z0-9]/gi, '').slice(-6).toLowerCase() || 'update';
  return base ? `${base}-${shortId}` : `update-${shortId}`;
}

function sanitizeOptionalUrl(val: unknown, maxLen = 500): string | undefined {
  const raw = sanitizeText(val, maxLen);
  if (!raw) return undefined;
  if (INTERNAL_PDF_URL_REGEX.test(raw)) {
    return raw;
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return undefined;
    }
    return parsed.toString().slice(0, maxLen);
  } catch {
    return undefined;
  }
}

function isBlockedPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase().trim();
  if (
    !host ||
    host === 'localhost' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }
  // Block IPv4 loopback, private, link-local, and cloud metadata ranges
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const octets = ipv4Match.slice(1).map((n) => Number(n));
    if (octets.some((o) => Number.isNaN(o) || o < 0 || o > 255)) return true;
    const [a, b] = octets;
    if (a === 127 || a === 10 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return true; // Do not allow raw IP addresses for government sources
  }
  if (host.includes(':')) {
    return true; // Block raw IPv6 literals
  }
  return false;
}

export function validateOfficialSourceUrl(rawUrl: string): { ok: true; url: string } | { ok: false; error: string } {
  const trimmed = sanitizeText(rawUrl, 500);
  if (!trimmed) {
    return { ok: false, error: 'Official source URL is required.' };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: 'Invalid URL format. Please provide a full https:// URL.' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, error: 'Only http:// and https:// URLs are allowed.' };
  }
  const hostname = parsed.hostname.toLowerCase();
  if (isBlockedPrivateHost(hostname)) {
    return { ok: false, error: 'Private, local, or IP-based addresses are blocked for security.' };
  }
  const isPermitted = PERMITTED_OFFICIAL_HOST_SUFFIXES.some(
    (suffix) => hostname === suffix || hostname.endsWith(suffix)
  );
  if (!isPermitted) {
    return {
      ok: false,
      error:
        'Only official Indian government, recruitment board, or university domains (.gov.in, .nic.in, .ac.in, .edu.in, ibps.in, sbi.co.in) are permitted for automatic fetching.',
    };
  }
  return { ok: true, url: parsed.toString() };
}

function decodeXmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseRssOrAtomFeed(
  xmlText: string
): Array<{ title: string; link?: string; description: string; pubDate?: string }> {
  const results: Array<{ title: string; link?: string; description: string; pubDate?: string }> = [];

  // RSS 2.0 <item>
  const itemMatches = xmlText.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  for (const block of itemMatches.slice(0, 15)) {
    const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const linkMatch = block.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
    const descMatch = block.match(/<description[^>]*>([\s\S]*?)<\/description>/i);
    const dateMatch = block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i);

    const title = decodeXmlEntities(titleMatch?.[1] || '').slice(0, 240);
    if (title.length < 4) continue;
    const link = sanitizeOptionalUrl(decodeXmlEntities(linkMatch?.[1] || ''));
    const description =
      decodeXmlEntities(descMatch?.[1] || '').slice(0, 1200) ||
      'Discovered from official RSS feed. Please review and verify official details before publishing.';
    const pubDate = decodeXmlEntities(dateMatch?.[1] || '').slice(0, 40) || undefined;
    results.push({ title, link, description, pubDate });
  }

  if (results.length > 0) return results;

  // Atom <entry>
  const entryMatches = xmlText.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
  for (const block of entryMatches.slice(0, 15)) {
    const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const linkHrefMatch = block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
    const summaryMatch =
      block.match(/<summary[^>]*>([\s\S]*?)<\/summary>/i) ||
      block.match(/<content[^>]*>([\s\S]*?)<\/content>/i);
    const dateMatch =
      block.match(/<updated[^>]*>([\s\S]*?)<\/updated>/i) ||
      block.match(/<published[^>]*>([\s\S]*?)<\/published>/i);

    const title = decodeXmlEntities(titleMatch?.[1] || '').slice(0, 240);
    if (title.length < 4) continue;
    const link = sanitizeOptionalUrl(linkHrefMatch?.[1] || '');
    const description =
      decodeXmlEntities(summaryMatch?.[1] || '').slice(0, 1200) ||
      'Discovered from official Atom feed. Please review and verify official details before publishing.';
    const pubDate = decodeXmlEntities(dateMatch?.[1] || '').slice(0, 40) || undefined;
    results.push({ title, link, description, pubDate });
  }

  return results;
}

function makeDedupeKey(parts: string[]): string {
  const normalized = parts
    .map((p) => p.toLowerCase().replace(/\s+/g, ' ').trim())
    .join('|');
  return crypto.createHash('sha256').update(normalized).digest('hex').slice(0, 32);
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeEmailAddress(val: unknown): val is string {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > 180 || /[\r\n]/.test(trimmed)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

interface SmtpRuntimeConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

function isPlaceholderOrEmpty(val: string | undefined): boolean {
  const trimmed = (val || '').trim();
  if (!trimmed) return true;
  const lower = trimmed.toLowerCase();
  if (
    lower === 'none' ||
    lower === 'null' ||
    lower === 'undefined' ||
    lower === 'false' ||
    lower === 'off' ||
    lower === 'disabled' ||
    lower === 'optional' ||
    lower === 'pending' ||
    lower === 'n/a' ||
    lower === 'na' ||
    lower === 'todo' ||
    lower === 'not_configured' ||
    lower === 'not-configured' ||
    lower === 'not configured' ||
    /^my[_-]/i.test(trimmed) ||
    /^your[_-]/i.test(trimmed) ||
    /^placeholder/i.test(trimmed)
  ) {
    return true;
  }
  return false;
}

function isRealVapidKey(val: string | undefined): boolean {
  if (isPlaceholderOrEmpty(val)) return false;
  const trimmed = (val || '').trim();
  return trimmed.length >= 60 && !/\s/.test(trimmed);
}

function isRealWhatsappToken(val: string | undefined): boolean {
  if (isPlaceholderOrEmpty(val)) return false;
  const trimmed = (val || '').trim();
  return trimmed.length >= 30 && !/\s/.test(trimmed);
}

function isRealWhatsappPhoneId(val: string | undefined): boolean {
  if (isPlaceholderOrEmpty(val)) return false;
  const trimmed = (val || '').trim();
  return /^\d{10,22}$/.test(trimmed);
}

function getSmtpRuntimeConfig(): SmtpRuntimeConfig | null {
  const user = (process.env.SMTP_USER || '').trim();
  const rawPass = (process.env.SMTP_PASS || '').trim();
  if (isPlaceholderOrEmpty(user) || isPlaceholderOrEmpty(rawPass)) {
    return null;
  }
  const isGmailUser = /@(gmail|googlemail)\.com$/i.test(user);
  const rawHost = (process.env.SMTP_HOST || '').trim();
  const host = (!isPlaceholderOrEmpty(rawHost) ? rawHost : '') || (isGmailUser ? 'smtp.gmail.com' : '');
  if (!host) {
    return null;
  }
  const compactPass = rawPass.replace(/\s+/g, '');
  const pass =
    host.toLowerCase() === 'smtp.gmail.com' && compactPass.length === 16 ? compactPass : rawPass;
  const rawPort = Number.parseInt((process.env.SMTP_PORT || '587').trim(), 10);
  const port = Number.isFinite(rawPort) && rawPort > 0 && rawPort <= 65535 ? rawPort : 587;
  const rawFrom = (process.env.SMTP_FROM || '').trim();
  const from = (!isPlaceholderOrEmpty(rawFrom) ? rawFrom : '') || `NEHA ENTERPRISE, LAUKAHA <${user}>`;
  return {
    host,
    port,
    secure: port === 465,
    user,
    pass,
    from,
  };
}

function createSmtpTransporter(cfg: SmtpRuntimeConfig) {
  return nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
}

function getChannelConfig(): NotificationChannelConfigStatus {
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const isGmailUser = !isPlaceholderOrEmpty(smtpUser) && /@(gmail|googlemail)\.com$/i.test(smtpUser);
  const missingSmtp: string[] = [];
  if (isPlaceholderOrEmpty(process.env.SMTP_HOST) && !isGmailUser) missingSmtp.push('SMTP_HOST');
  if (isPlaceholderOrEmpty(process.env.SMTP_USER)) missingSmtp.push('SMTP_USER');
  if (isPlaceholderOrEmpty(process.env.SMTP_PASS)) missingSmtp.push('SMTP_PASS');

  const missingPush: string[] = [];
  if (!isRealVapidKey(process.env.VITE_FIREBASE_VAPID_KEY)) {
    missingPush.push('VITE_FIREBASE_VAPID_KEY');
  }

  const missingWhatsapp: string[] = [];
  if (!isRealWhatsappToken(process.env.WHATSAPP_BUSINESS_TOKEN)) {
    missingWhatsapp.push('WHATSAPP_BUSINESS_TOKEN');
  }
  if (!isRealWhatsappPhoneId(process.env.WHATSAPP_PHONE_NUMBER_ID)) {
    missingWhatsapp.push('WHATSAPP_PHONE_NUMBER_ID');
  }

  const emailConfigured = missingSmtp.length === 0;
  const fcmVapidConfigured = missingPush.length === 0;
  const whatsappConfigured = missingWhatsapp.length === 0;

  return {
    inAppReady: true,
    whatsappClickToChatReady: true,
    webPushReady: fcmVapidConfigured,
    pwaPushReady: fcmVapidConfigured,
    fcmVapidConfigured,
    emailConfigured,
    whatsappConfigured,
    setupRequirements: {
      email: {
        configured: emailConfigured,
        missingKeys: missingSmtp,
        note: emailConfigured
          ? 'SMTP Email configured (free Gmail App Password supported). Ready to verify and send emails.'
          : 'Optional Free Email: Add SMTP_HOST (smtp.gmail.com), SMTP_PORT (587), SMTP_USER (Gmail address), and SMTP_PASS (16-char Gmail App Password) in Secrets.',
      },
      push: {
        configured: fcmVapidConfigured,
        missingKeys: missingPush,
        note: fcmVapidConfigured
          ? 'Firebase Web Push VAPID key configured for background Web & Android PWA push alerts.'
          : 'Optional only: Website, Apply, Preview, Publish & In-App alerts work without this. Add VITE_FIREBASE_VAPID_KEY later if you want background push.',
      },
      whatsapp: {
        configured: whatsappConfigured,
        missingKeys: missingWhatsapp,
        note: whatsappConfigured
          ? 'WhatsApp Business Cloud API configured on server (Click-to-Chat also active).'
          : 'Optional (Paid API Off): Free WhatsApp Click-to-Chat is already active across the site. Leave blank to avoid paid WhatsApp API billing.',
      },
    },
  };
}

export function createNotificationEngine(dataDir: string) {
  const storePath = path.join(dataDir, 'neha-notifications-store.json');

  function createEmptyStore(): NotificationStoreFile {
    return {
      version: 1,
      notifications: [],
      sources: createInitialNotificationSources(),
      subscriptions: [],
      preferences: [],
      deliveryLogs: [],
      campaigns: [],
    };
  }

  function loadStore(): NotificationStoreFile {
    try {
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      if (!fs.existsSync(storePath)) {
        const initial = createEmptyStore();
        saveStore(initial);
        return initial;
      }
      const raw = fs.readFileSync(storePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<NotificationStoreFile>;
      const initialSources = createInitialNotificationSources();
      const existingSources = Array.isArray(parsed.sources) ? parsed.sources : [];
      const existingSourceIds = new Set(existingSources.map((s) => s.id));
      const mergedSources = [
        ...existingSources,
        ...initialSources.filter((s) => !existingSourceIds.has(s.id)),
      ];

      const notifications = (Array.isArray(parsed.notifications) ? parsed.notifications : []).map(
        (n) => ({
          ...n,
          slug: n.slug || makeNotificationSlug(n.title || 'update', n.id || 'item'),
        })
      );

      return {
        version: 1,
        notifications,
        sources: mergedSources,
        subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [],
        preferences: Array.isArray(parsed.preferences) ? parsed.preferences : [],
        deliveryLogs: Array.isArray(parsed.deliveryLogs) ? parsed.deliveryLogs : [],
        campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : [],
        categoryOverrides:
          parsed.categoryOverrides && typeof parsed.categoryOverrides === 'object'
            ? parsed.categoryOverrides
            : {},
      };
    } catch {
      return createEmptyStore();
    }
  }

  function saveStore(next: NotificationStoreFile): void {
    try {
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      const tmp = `${storePath}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(next, null, 2), 'utf8');
      fs.renameSync(tmp, storePath);
    } catch (err) {
      console.error('Failed to persist notification store:', err);
    }
  }

  const store = loadStore();

  function getMatchingSubscribers(category: NotificationCategoryId): CustomerNotificationPreferenceRecord[] {
    return store.preferences.filter(
      (p) => p.optedIn && Array.isArray(p.categories) && p.categories.includes(category)
    );
  }

  async function dispatchEmailsForLog(
    logId: string,
    campaignId: string,
    notification: NotificationRecord,
    recipients: CustomerNotificationPreferenceRecord[]
  ): Promise<void> {
    const smtpCfg = getSmtpRuntimeConfig();
    if (!smtpCfg) return;

    const validEmails = Array.from(
      new Set(
        recipients
          .map((r) => (r.email || '').trim().toLowerCase())
          .filter((email) => isSafeEmailAddress(email))
      )
    );

    if (validEmails.length === 0) return;

    const transporter = createSmtpTransporter(smtpCfg);
    const safeTitle = notification.title.replace(/[\r\n]+/g, ' ').trim();
    const subject = `[NEHA ENTERPRISE] ${safeTitle}`;
    const safeLink =
      sanitizeOptionalUrl(notification.applicationUrl) ||
      sanitizeOptionalUrl(notification.officialSourceUrl) ||
      sanitizeOptionalUrl(notification.officialPdfUrl) ||
      'https://nehaenterpriselkh.in';

    const priceLineText =
      notification.category === 'service_rate_update' &&
      typeof notification.priceChangeNew === 'number'
        ? typeof notification.priceChangeOld === 'number'
          ? `Updated Service Rate: Rs.${notification.priceChangeOld} -> Rs.${notification.priceChangeNew}`
          : `Approved Live Service Rate: Rs.${notification.priceChangeNew}`
        : '';

    const textLines = [
      'NEHA ENTERPRISE, LAUKAHA — Smart Notification & Alert',
      '======================================================',
      '',
      safeTitle,
      notification.department ? `Department / Organization: ${notification.department}` : '',
      priceLineText,
      notification.lastDate ? `Last Date: ${notification.lastDate}` : '',
      notification.examDate ? `Exam Date: ${notification.examDate}` : '',
      notification.vacancyInfo ? `Vacancies: ${notification.vacancyInfo}` : '',
      '',
      notification.description,
      '',
      `Official Reference / Portal: ${safeLink}`,
      '',
      'Need assistance with online application or document support?',
      'Visit NEHA ENTERPRISE, Laukaha Bazar, Madhubani (Bihar) or https://nehaenterpriselkh.in',
      'You received this alert because you opted into NEHA ENTERPRISE email notifications.',
    ].filter(Boolean);

    const htmlBody = `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;border:1px solid #dbeafe;border-radius:12px;overflow:hidden;background:#ffffff;color:#0f172a;">
        <div style="background:#0B1E4B;color:#ffffff;padding:18px 22px;">
          <div style="font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#67e8f9;font-weight:bold;">NEHA ENTERPRISE, LAUKAHA</div>
          <h2 style="margin:6px 0 0;font-size:18px;line-height:1.35;color:#ffffff;">${escapeHtml(safeTitle)}</h2>
        </div>
        <div style="padding:20px 22px;font-size:14px;line-height:1.6;">
          ${notification.department ? `<p style="margin:0 0 10px;font-size:13px;color:#1d4ed8;"><strong>Organization:</strong> ${escapeHtml(notification.department)}</p>` : ''}
          ${priceLineText ? `<p style="margin:0 0 12px;padding:10px 12px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;color:#065f46;font-weight:bold;">${escapeHtml(priceLineText)}</p>` : ''}
          <p style="margin:0 0 14px;white-space:pre-line;">${escapeHtml(notification.description)}</p>
          ${notification.lastDate || notification.examDate || notification.vacancyInfo ? `
            <div style="margin:0 0 16px;padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:13px;">
              ${notification.vacancyInfo ? `<div><strong>Vacancies:</strong> ${escapeHtml(notification.vacancyInfo)}</div>` : ''}
              ${notification.lastDate ? `<div><strong>Last Date:</strong> ${escapeHtml(notification.lastDate)}</div>` : ''}
              ${notification.examDate ? `<div><strong>Exam Date:</strong> ${escapeHtml(notification.examDate)}</div>` : ''}
            </div>
          ` : ''}
          <p style="margin:0 0 16px;">
            <a href="${escapeHtml(safeLink)}" style="display:inline-block;background:#1d4ed8;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:8px;font-weight:bold;font-size:13px;">View Official Details</a>
          </p>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0;" />
          <p style="margin:0;font-size:12px;color:#64748b;">
            NEHA ENTERPRISE · Laukaha Bazar, Madhubani, Bihar · <a href="https://nehaenterpriselkh.in" style="color:#1d4ed8;">nehaenterpriselkh.in</a><br/>
            You received this email because you subscribed to this alert category. You can update or pause email preferences anytime in the Notification Center.
          </p>
        </div>
      </div>
    `;

    let delivered = 0;
    let failed = 0;
    let lastErrorSummary = '';

    for (const email of validEmails) {
      try {
        await transporter.sendMail({
          from: smtpCfg.from,
          to: email,
          subject,
          text: textLines.join('\n'),
          html: htmlBody,
        });
        delivered += 1;
      } catch (err) {
        failed += 1;
        lastErrorSummary =
          err instanceof Error
            ? err.message.replace(/password|pass|auth|secret/gi, '[redacted]').slice(0, 140)
            : 'SMTP transport rejected delivery.';
      }
    }

    const logIdx = store.deliveryLogs.findIndex((l) => l.id === logId);
    if (logIdx !== -1) {
      store.deliveryLogs[logIdx] = {
        ...store.deliveryLogs[logIdx],
        status: delivered > 0 ? 'delivered' : 'failed',
        deliveredCount: delivered,
        failedCount: failed,
        detail:
          failed === 0
            ? `Email delivered via SMTP to ${delivered} opted-in recipient(s).`
            : delivered > 0
              ? `Delivered to ${delivered} recipient(s); ${failed} failed (${lastErrorSummary}).`
              : `SMTP delivery failed for ${failed} recipient(s): ${lastErrorSummary}`,
      };
    }

    if (failed > 0) {
      const cmpIdx = store.campaigns.findIndex((c) => c.id === campaignId);
      if (cmpIdx !== -1) {
        store.campaigns[cmpIdx] = {
          ...store.campaigns[cmpIdx],
          failedCount: store.campaigns[cmpIdx].failedCount + failed,
        };
      }
    }

    saveStore(store);
  }

  function dispatchNotificationCampaign(
    notification: NotificationRecord,
    mode: NotificationCampaignRecord['mode'],
    actor: string
  ): { campaign: NotificationCampaignRecord; logs: NotificationDeliveryLogRecord[] } {
    const nowIso = new Date().toISOString();
    const channelConfig = getChannelConfig();
    const matching = getMatchingSubscribers(notification.category);
    const pushEligible = matching.filter(
      (p) => (p.webPushEnabled || p.pwaPushEnabled) && p.pushPermission === 'granted'
    );
    const emailEligible = matching.filter(
      (p) => p.emailEnabled && isSafeEmailAddress(p.email)
    );
    const whatsappEligible = matching.filter((p) => p.whatsappEnabled && Boolean(p.whatsappNumber));

    const campaignId = `cmp-${crypto.randomUUID().slice(0, 10)}`;
    const logs: NotificationDeliveryLogRecord[] = [];
    let pendingEmailLogId: string | null = null;

    // 1. In-App / Website Notification Center delivery (always live & free)
    logs.push({
      id: `log-${crypto.randomUUID().slice(0, 10)}`,
      notificationId: notification.id,
      notificationTitle: notification.title,
      campaignId,
      channel: 'in_app',
      status: 'delivered',
      recipientCount: matching.length,
      deliveredCount: matching.length,
      failedCount: 0,
      detail:
        matching.length > 0
          ? `Published to Website & Android PWA Notification Center for ${matching.length} opted-in subscriber(s).`
          : 'Published to Website & Android PWA Notification Center (0 category subscribers registered yet).',
      sentBy: actor,
      createdAt: nowIso,
    });

    // 2. Web & Android PWA Push delivery (honest pending status until Firebase VAPID key is configured)
    if (pushEligible.length > 0) {
      const vapidReady = Boolean(channelConfig.fcmVapidConfigured);
      logs.push({
        id: `log-${crypto.randomUUID().slice(0, 10)}`,
        notificationId: notification.id,
        notificationTitle: notification.title,
        campaignId,
        channel: 'pwa_push',
        status: vapidReady ? 'delivered' : 'skipped_unconfigured',
        recipientCount: pushEligible.length,
        deliveredCount: vapidReady ? pushEligible.length : 0,
        failedCount: 0,
        detail: vapidReady
          ? `Dispatched to ${pushEligible.length} browser/PWA push-consented subscriber(s).`
          : `Background push pending Firebase VAPID key (VITE_FIREBASE_VAPID_KEY). ${pushEligible.length} subscriber(s) still notified in-app.`,
        sentBy: actor,
        createdAt: nowIso,
      });
    }

    // 3. Email channel — real SMTP delivery via Nodemailer when SMTP secrets are configured
    if (emailEligible.length > 0) {
      const emailLogId = `log-${crypto.randomUUID().slice(0, 10)}`;
      if (channelConfig.emailConfigured) {
        pendingEmailLogId = emailLogId;
      }
      logs.push({
        id: emailLogId,
        notificationId: notification.id,
        notificationTitle: notification.title,
        campaignId,
        channel: 'email',
        status: channelConfig.emailConfigured ? 'queued' : 'skipped_unconfigured',
        recipientCount: emailEligible.length,
        deliveredCount: 0,
        failedCount: 0,
        detail: channelConfig.emailConfigured
          ? `Sending email via configured SMTP server to ${emailEligible.length} opted-in recipient(s)...`
          : `SMTP email provider not configured in server secrets. ${emailEligible.length} opted-in recipient(s) still notified in-app.`,
        sentBy: actor,
        createdAt: nowIso,
      });
    }

    // 4. WhatsApp Business API — pending configuration until credentials are provided
    if (whatsappEligible.length > 0) {
      logs.push({
        id: `log-${crypto.randomUUID().slice(0, 10)}`,
        notificationId: notification.id,
        notificationTitle: notification.title,
        campaignId,
        channel: 'whatsapp',
        status: channelConfig.whatsappConfigured ? 'queued' : 'skipped_unconfigured',
        recipientCount: whatsappEligible.length,
        deliveredCount: 0,
        failedCount: 0,
        detail: channelConfig.whatsappConfigured
          ? `WhatsApp Business API dispatch queued for ${whatsappEligible.length} opted-in recipient(s).`
          : `WhatsApp Business API pending configuration (WHATSAPP_BUSINESS_TOKEN & WHATSAPP_PHONE_NUMBER_ID). ${whatsappEligible.length} recipient(s) notified in-app.`,
        sentBy: actor,
        createdAt: nowIso,
      });
    }

    const campaign: NotificationCampaignRecord = {
      id: campaignId,
      notificationId: notification.id,
      title: notification.title,
      category: notification.category,
      mode,
      status: 'sent',
      targetSubscriberCount: matching.length,
      deliveredCount: matching.length,
      failedCount: 0,
      createdBy: actor,
      createdAt: nowIso,
      sentAt: nowIso,
    };

    store.campaigns = [campaign, ...store.campaigns].slice(0, 300);
    store.deliveryLogs = [...logs, ...store.deliveryLogs].slice(0, 600);
    saveStore(store);

    // Trigger real SMTP email delivery asynchronously without blocking HTTP response
    if (pendingEmailLogId && emailEligible.length > 0) {
      void dispatchEmailsForLog(pendingEmailLogId, campaignId, notification, emailEligible).catch(
        (err) => {
          console.error('Async SMTP notification dispatch error:', err);
        }
      );
    }

    return { campaign, logs };
  }

  /**
   * Promotes verified scheduled notifications whose scheduledFor time has arrived,
   * and expires published notifications past their expiryDate.
   */
  function processScheduledAndExpired(): void {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    let changed = false;

    for (let i = 0; i < store.notifications.length; i++) {
      const n = store.notifications[i];
      if (
        n.status === 'scheduled' &&
        n.verificationStatus === 'verified' &&
        n.scheduledFor &&
        Date.parse(n.scheduledFor) <= nowMs
      ) {
        const updated: NotificationRecord = {
          ...n,
          status: 'published',
          publishedAt: nowIso,
          publishDate: n.publishDate || nowIso.slice(0, 10),
          updatedAt: nowIso,
        };
        store.notifications[i] = updated;
        dispatchNotificationCampaign(updated, 'scheduled', n.approvedBy || n.createdBy || 'Scheduler');
        changed = true;
      } else if (
        n.status === 'published' &&
        n.expiryDate &&
        Date.parse(n.expiryDate.length === 10 ? `${n.expiryDate}T23:59:59Z` : n.expiryDate) < nowMs
      ) {
        store.notifications[i] = {
          ...n,
          status: 'expired',
          updatedAt: nowIso,
        };
        changed = true;
      }
    }

    if (changed) {
      saveStore(store);
    }
  }

  /**
   * Automatic Service Price Update Alert hook.
   * Called whenever Admin approves & publishes a service price change or publishes a new live price.
   * Guarantees zero duplicates via deterministic dedupeKey.
   */
  function createAutoPriceUpdateNotification(params: {
    serviceId: string;
    itemId: string;
    serviceNameEn: string;
    serviceNameHi: string;
    oldPrice: number | null;
    newPrice: number | null;
    actor: string;
    note?: string;
  }): { created: boolean; notification?: NotificationRecord; reason?: string } {
    if (params.newPrice === null) {
      return { created: false, reason: 'Custom quotation without fixed numeric customer price.' };
    }
    if (params.oldPrice !== null && params.oldPrice === params.newPrice) {
      return { created: false, reason: 'Price value did not change.' };
    }

    const dedupeKey = `auto-price-${params.itemId}-${params.oldPrice ?? 'none'}-${params.newPrice}`;
    const existingDup = store.notifications.find((n) => n.dedupeKey === dedupeKey);
    if (existingDup) {
      return { created: false, notification: existingDup, reason: 'Duplicate price update alert prevented.' };
    }

    const nowIso = new Date().toISOString();
    const isIncrease = params.oldPrice !== null && params.newPrice > params.oldPrice;
    const isDecrease = params.oldPrice !== null && params.newPrice < params.oldPrice;

    const title =
      params.oldPrice === null
        ? `Service Rate Published: ${params.serviceNameEn} (₹${params.newPrice})`
        : isIncrease
          ? `Service Price Updated (Increase): ${params.serviceNameEn} (₹${params.oldPrice} → ₹${params.newPrice})`
          : isDecrease
            ? `Service Price Reduced: ${params.serviceNameEn} (₹${params.oldPrice} → ₹${params.newPrice})`
            : `Service Rate Updated: ${params.serviceNameEn} (₹${params.newPrice})`;

    const descriptionParts = [
      params.oldPrice === null
        ? `NEHA ENTERPRISE, Laukaha has published the official approved customer rate for ${params.serviceNameEn} (${params.serviceNameHi}) at ₹${params.newPrice}.`
        : `NEHA ENTERPRISE, Laukaha has updated the approved customer rate for ${params.serviceNameEn} (${params.serviceNameHi}). Previous Price: ₹${params.oldPrice} | New Approved Price: ₹${params.newPrice}.`,
      params.note ? `Admin Note: ${params.note}` : '',
    ].filter(Boolean);

    const record: NotificationRecord = {
      id: `ntf-price-${crypto.randomUUID().slice(0, 10)}`,
      title: title.slice(0, 240),
      description: descriptionParts.join(' ').slice(0, 4000),
      category: 'service_rate_update',
      department: 'NEHA ENTERPRISE, Laukaha',
      verificationStatus: 'verified',
      status: 'published',
      createdBy: params.actor,
      approvedBy: params.actor,
      publishDate: nowIso.slice(0, 10),
      publishedAt: nowIso,
      dedupeKey,
      priceChangeOld: params.oldPrice,
      priceChangeNew: params.newPrice,
      serviceId: params.serviceId,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    store.notifications = [record, ...store.notifications];
    saveStore(store);
    dispatchNotificationCampaign(record, 'auto_price_update', params.actor);

    return { created: true, notification: record };
  }

  function getManagedCategories(): NotificationCategoryMeta[] {
    const overrides = store.categoryOverrides || {};
    return NOTIFICATION_CATEGORIES.map((cat) => ({
      ...cat,
      active: typeof overrides[cat.id] === 'boolean' ? overrides[cat.id] : cat.active,
    }));
  }

  function getPublishedNotifications(): NotificationRecord[] {
    processScheduledAndExpired();
    return store.notifications.filter(
      (n) => n.status === 'published' && n.verificationStatus === 'verified'
    );
  }

  function buildAdminDashboard(): AdminNotificationDashboardData {
    processScheduledAndExpired();

    const optedInPrefs = store.preferences.filter((p) => p.optedIn);
    const pushSubscribers = optedInPrefs.filter(
      (p) => (p.webPushEnabled || p.pwaPushEnabled) && p.pushPermission === 'granted'
    ).length;

    const categorySubscribers: Record<string, number> = {};
    for (const catId of ALL_NOTIFICATION_CATEGORY_IDS) {
      categorySubscribers[catId] = 0;
    }
    for (const pref of optedInPrefs) {
      for (const cat of pref.categories) {
        if (cat in categorySubscribers) {
          categorySubscribers[cat] += 1;
        }
      }
    }

    const failedDeliveriesCount = store.deliveryLogs.filter((l) => l.status === 'failed').length;
    const totalNotificationsSent = store.campaigns.filter((c) => c.status === 'sent').length;

    return {
      notifications: store.notifications,
      sources: store.sources,
      categories: getManagedCategories(),
      preferences: store.preferences,
      subscriptions: store.subscriptions,
      deliveryLogs: store.deliveryLogs,
      campaigns: store.campaigns,
      channelConfig: getChannelConfig(),
      stats: {
        totalRegisteredSubscribers: optedInPrefs.length,
        pushSubscribers,
        totalNotificationsSent,
        pendingVerificationCount: store.notifications.filter(
          (n) => n.status === 'pending_verification' || n.verificationStatus === 'pending_verification'
        ).length,
        publishedCount: store.notifications.filter((n) => n.status === 'published').length,
        scheduledCount: store.notifications.filter((n) => n.status === 'scheduled').length,
        failedDeliveriesCount,
        categorySubscribers,
      },
    };
  }

  function registerRoutes(
    app: Express,
    requireAdmin: (req: AdminAuthedRequest, res: Response, next: NextFunction) => void
  ): void {
    const pdfUploadDir = path.resolve(dataDir, 'uploads', 'pdfs');

    // Periodic schedule/expiry processor every 30s
    const timer = setInterval(() => {
      processScheduledAndExpired();
    }, 30_000);
    if (typeof timer.unref === 'function') {
      timer.unref();
    }

    // --- PUBLIC / CUSTOMER ROUTES ---

    app.get('/api/public/notifications', (_req, res) => {
      const published = getPublishedNotifications();
      res.json({
        notifications: published,
        categories: getManagedCategories(),
        channelConfig: getChannelConfig(),
      });
    });

    app.get('/api/public/notifications/pdf/:filename', (req, res) => {
      const filename = sanitizeText(req.params.filename, 100);
      if (!SAFE_PDF_FILENAME_REGEX.test(filename)) {
        res.status(400).json({ error: 'Invalid PDF filename.' });
        return;
      }
      const targetPath = path.resolve(pdfUploadDir, filename);
      if (!targetPath.startsWith(pdfUploadDir + path.sep) || !fs.existsSync(targetPath)) {
        res.status(404).json({ error: 'Official PDF file not found.' });
        return;
      }
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.sendFile(targetPath);
    });

    app.get('/api/public/notifications/item/:slugOrId', (req, res) => {
      const key = sanitizeText(req.params.slugOrId, 160).toLowerCase();
      if (!key) {
        res.status(400).json({ error: 'Notification identifier is required.' });
        return;
      }
      const published = getPublishedNotifications();
      const found =
        published.find(
          (n) => (n.slug || '').toLowerCase() === key || n.id.toLowerCase() === key
        ) || null;
      if (!found) {
        res.status(404).json({ error: 'Notification not found.' });
        return;
      }
      res.json({ notification: found });
    });

    app.get('/api/public/notifications/preferences', (req, res) => {
      const subscriberKey = sanitizeText(req.query.subscriberKey, 120);
      if (!subscriberKey) {
        res.json({ preference: null, channelConfig: getChannelConfig() });
        return;
      }
      const pref = store.preferences.find((p) => p.subscriberKey === subscriberKey) || null;
      res.json({ preference: pref, channelConfig: getChannelConfig() });
    });

    app.post('/api/public/notifications/preferences', (req, res) => {
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
        string,
        unknown
      >;
      const subscriberKey = sanitizeText(body.subscriberKey, 120);
      if (!subscriberKey || subscriberKey.length < 3) {
        res.status(400).json({ error: 'Valid subscriber identifier is required.' });
        return;
      }

      const customerName = sanitizeText(body.customerName, 120) || 'NEHA Customer';
      const customerPhone = sanitizeText(body.customerPhone, 20) || undefined;
      const email = sanitizeText(body.email, 160) || undefined;
      const whatsappNumber = sanitizeText(body.whatsappNumber, 20) || undefined;
      const userId = sanitizeText(body.userId, 128) || undefined;
      const optedIn = typeof body.optedIn === 'boolean' ? body.optedIn : true;
      const webPushEnabled = typeof body.webPushEnabled === 'boolean' ? body.webPushEnabled : false;
      const pwaPushEnabled = typeof body.pwaPushEnabled === 'boolean' ? body.pwaPushEnabled : false;
      const emailEnabled = typeof body.emailEnabled === 'boolean' ? body.emailEnabled : false;
      const whatsappEnabled =
        typeof body.whatsappEnabled === 'boolean' ? body.whatsappEnabled : false;
      const pushPermission: PushPermissionState = VALID_PUSH_PERMISSIONS.has(
        body.pushPermission as PushPermissionState
      )
        ? (body.pushPermission as PushPermissionState)
        : 'default';

      const rawCategories = Array.isArray(body.categories) ? body.categories : DEFAULT_CUSTOMER_CATEGORIES;
      const categories = Array.from(
        new Set(
          rawCategories
            .filter((c): c is NotificationCategoryId => typeof c === 'string' && VALID_CATEGORY_IDS.has(c))
            .slice(0, 30)
        )
      );

      const nowIso = new Date().toISOString();
      const idx = store.preferences.findIndex((p) => p.subscriberKey === subscriberKey);
      const existingPref = idx >= 0 ? store.preferences[idx] : null;

      const updatedPref: CustomerNotificationPreferenceRecord = {
        id: existingPref?.id || `pref-${crypto.randomUUID().slice(0, 10)}`,
        subscriberKey,
        userId: userId || existingPref?.userId,
        customerName,
        customerPhone,
        email,
        whatsappNumber,
        optedIn,
        webPushEnabled: optedIn && webPushEnabled,
        pwaPushEnabled: optedIn && pwaPushEnabled,
        emailEnabled: optedIn && emailEnabled,
        whatsappEnabled: optedIn && whatsappEnabled,
        pushPermission,
        categories,
        readNotificationIds: existingPref?.readNotificationIds || [],
        createdAt: existingPref?.createdAt || nowIso,
        updatedAt: nowIso,
      };

      if (idx >= 0) {
        store.preferences[idx] = updatedPref;
      } else {
        store.preferences.unshift(updatedPref);
      }

      // Synchronize channel subscriptions cleanly
      const fcmToken = sanitizeText(body.fcmToken, 400) || undefined;
      const desiredChannels: Array<{
        channel: NotificationSubscriptionRecord['channel'];
        active: boolean;
      }> = [
        {
          channel: 'web_push',
          active: updatedPref.optedIn && updatedPref.webPushEnabled && pushPermission === 'granted',
        },
        {
          channel: 'pwa_push',
          active: updatedPref.optedIn && updatedPref.pwaPushEnabled && pushPermission === 'granted',
        },
        {
          channel: 'email',
          active: updatedPref.optedIn && updatedPref.emailEnabled && Boolean(email),
        },
        {
          channel: 'whatsapp',
          active: updatedPref.optedIn && updatedPref.whatsappEnabled && Boolean(whatsappNumber),
        },
      ];

      for (const ch of desiredChannels) {
        const sIdx = store.subscriptions.findIndex(
          (s) => s.subscriberKey === subscriberKey && s.channel === ch.channel
        );
        if (sIdx >= 0) {
          store.subscriptions[sIdx] = {
            ...store.subscriptions[sIdx],
            customerName,
            customerPhone,
            email,
            whatsappNumber,
            pushPermission,
            fcmToken: fcmToken || store.subscriptions[sIdx].fcmToken,
            consentGranted: updatedPref.optedIn,
            active: ch.active,
            updatedAt: nowIso,
          };
        } else if (ch.active) {
          store.subscriptions.unshift({
            id: `sub-${crypto.randomUUID().slice(0, 10)}`,
            subscriberKey,
            userId: updatedPref.userId,
            customerName,
            customerPhone,
            email,
            whatsappNumber,
            channel: ch.channel,
            pushPermission,
            fcmToken,
            consentGranted: true,
            active: true,
            createdAt: nowIso,
            updatedAt: nowIso,
          });
        }
      }

      saveStore(store);
      res.json({ preference: updatedPref });
    });

    app.post('/api/public/notifications/read', (req, res) => {
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
        string,
        unknown
      >;
      const subscriberKey = sanitizeText(body.subscriberKey, 120);
      if (!subscriberKey) {
        res.status(400).json({ error: 'subscriberKey is required.' });
        return;
      }

      const ids = Array.isArray(body.notificationIds)
        ? body.notificationIds.filter((x): x is string => typeof x === 'string' && x.length <= 128)
        : typeof body.notificationId === 'string'
          ? [body.notificationId]
          : [];

      const markUnread = body.unread === true;
      const nowIso = new Date().toISOString();
      const idx = store.preferences.findIndex((p) => p.subscriberKey === subscriberKey);
      if (idx === -1) {
        const created: CustomerNotificationPreferenceRecord = {
          id: `pref-${crypto.randomUUID().slice(0, 10)}`,
          subscriberKey,
          customerName: 'Guest Visitor',
          optedIn: false,
          webPushEnabled: false,
          pwaPushEnabled: false,
          emailEnabled: false,
          whatsappEnabled: false,
          pushPermission: 'default',
          categories: [...DEFAULT_CUSTOMER_CATEGORIES],
          readNotificationIds: markUnread ? [] : ids.slice(0, 200),
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        store.preferences.unshift(created);
        saveStore(store);
        res.json({ preference: created });
        return;
      }

      const current = store.preferences[idx];
      const readSet = new Set(current.readNotificationIds || []);
      for (const id of ids) {
        if (markUnread) {
          readSet.delete(id);
        } else {
          readSet.add(id);
        }
      }

      const updated: CustomerNotificationPreferenceRecord = {
        ...current,
        readNotificationIds: Array.from(readSet).slice(-200),
        updatedAt: nowIso,
      };
      store.preferences[idx] = updated;
      saveStore(store);
      res.json({ preference: updated });
    });

    // --- ADMIN NOTIFICATION CENTER ROUTES ---

    app.get('/api/admin/notifications/dashboard', requireAdmin, (_req, res) => {
      res.json(buildAdminDashboard());
    });

    app.post('/api/admin/notifications', requireAdmin, (req: AdminAuthedRequest, res) => {
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
        string,
        unknown
      >;
      const title = sanitizeText(body.title, 240);
      const description = sanitizeText(body.description, 4000);
      const category = body.category as NotificationCategoryId;

      if (title.length < 3) {
        res.status(400).json({ error: 'Notification title must be at least 3 characters.' });
        return;
      }
      if (description.length < 5) {
        res.status(400).json({ error: 'Notification description must be at least 5 characters.' });
        return;
      }
      if (!VALID_CATEGORY_IDS.has(category)) {
        res.status(400).json({ error: 'Select a valid notification category.' });
        return;
      }

      const jobCategory =
        typeof body.jobCategory === 'string' && VALID_JOB_CATEGORY_IDS.has(body.jobCategory)
          ? (body.jobCategory as JobAlertCategoryId)
          : undefined;
      const department = sanitizeText(body.department, 200) || undefined;
      const officialSourceUrl = sanitizeOptionalUrl(body.officialSourceUrl);
      const officialPdfUrl = sanitizeOptionalUrl(body.officialPdfUrl);
      const applicationUrl = sanitizeOptionalUrl(body.applicationUrl);
      const admitCardResultUrl = sanitizeOptionalUrl(body.admitCardResultUrl);
      const attachmentUrl = sanitizeOptionalUrl(body.attachmentUrl);

      if (body.officialSourceUrl && !officialSourceUrl) {
        res.status(400).json({ error: 'Official Source URL must be a valid http(s) URL.' });
        return;
      }
      if (body.officialPdfUrl && !officialPdfUrl) {
        res.status(400).json({ error: 'Official PDF URL must be a valid http(s) URL or uploaded PDF.' });
        return;
      }
      if (body.applicationUrl && !applicationUrl) {
        res.status(400).json({ error: 'Official Apply URL must be a valid http(s) URL.' });
        return;
      }
      if (body.admitCardResultUrl && !admitCardResultUrl) {
        res.status(400).json({ error: 'Admit Card / Result URL must be a valid http(s) URL.' });
        return;
      }

      const dedupeKey = makeDedupeKey([
        title,
        category,
        department || '',
        officialSourceUrl || '',
        sanitizeText(body.lastDate, 40),
      ]);
      const normalizedTitle = title.toLowerCase().replace(/\s+/g, ' ').trim();
      const normalizedDept = (department || '').toLowerCase().replace(/\s+/g, ' ').trim();
      const duplicate = store.notifications.find(
        (n) =>
          n.status !== 'archived' &&
          (n.dedupeKey === dedupeKey ||
            (n.title.toLowerCase().replace(/\s+/g, ' ').trim() === normalizedTitle &&
              n.category === category &&
              (n.department || '').toLowerCase().replace(/\s+/g, ' ').trim() === normalizedDept))
      );
      if (duplicate) {
        res.status(409).json({
          error: `A matching notification ("${duplicate.title}") already exists. Duplicate creation prevented.`,
          existingId: duplicate.id,
        });
        return;
      }

      const nowIso = new Date().toISOString();
      const actor = req.adminActor || 'Admin';
      const verificationStatus: NotificationVerificationStatus =
        body.verificationStatus === 'verified' ? 'verified' : 'pending_verification';

      const requestedAction = sanitizeText(body.action, 30);
      const scheduledFor = sanitizeText(body.scheduledFor, 40) || undefined;
      let status: NotificationStatus =
        verificationStatus === 'verified' ? 'draft' : 'pending_verification';

      if (requestedAction === 'publish') {
        if (verificationStatus !== 'verified') {
          res.status(400).json({
            error: 'Please verify the official source before publishing a notification live.',
          });
          return;
        }
        status = 'published';
      } else if (requestedAction === 'schedule') {
        if (verificationStatus !== 'verified') {
          res.status(400).json({
            error: 'Please verify the official source before scheduling a notification.',
          });
          return;
        }
        if (!scheduledFor || Number.isNaN(Date.parse(scheduledFor))) {
          res.status(400).json({ error: 'Provide a valid schedule date and time.' });
          return;
        }
        status = 'scheduled';
      } else if (requestedAction === 'approve') {
        if (verificationStatus !== 'verified') {
          res.status(400).json({ error: 'Verify the official source before approving.' });
          return;
        }
        status = 'approved';
      }

      const newId = `ntf-${crypto.randomUUID().slice(0, 10)}`;
      const created: NotificationRecord = {
        id: newId,
        slug: makeNotificationSlug(title, newId),
        title,
        description,
        category,
        jobCategory,
        department,
        district: sanitizeText(body.district, 80) || undefined,
        eligibility: sanitizeText(body.eligibility, 500) || undefined,
        qualification: sanitizeText(body.qualification, 300) || undefined,
        ageLimit: sanitizeText(body.ageLimit, 200) || undefined,
        vacancyInfo: sanitizeText(body.vacancyInfo, 200) || undefined,
        applicationStartDate: sanitizeText(body.applicationStartDate, 40) || undefined,
        lastDate: sanitizeText(body.lastDate, 40) || undefined,
        examDate: sanitizeText(body.examDate, 60) || undefined,
        importantDates: sanitizeText(body.importantDates, 1000) || undefined,
        importantInstructions: sanitizeText(body.importantInstructions, 2000) || undefined,
        applicationFee: sanitizeText(body.applicationFee, 300) || undefined,
        officialSourceUrl,
        officialPdfUrl,
        uploadedPdfName: sanitizeText(body.uploadedPdfName, 160) || undefined,
        applicationUrl,
        admitCardResultUrl,
        attachmentUrl,
        isLatest: body.isLatest === true,
        isImportant: body.isImportant === true,
        verificationStatus,
        status,
        createdBy: actor,
        approvedBy:
          status === 'approved' || status === 'published' || status === 'scheduled'
            ? actor
            : undefined,
        publishDate:
          sanitizeText(body.publishDate, 40) ||
          (status === 'published' ? nowIso.slice(0, 10) : undefined),
        publishedAt: status === 'published' ? nowIso : undefined,
        scheduledFor: status === 'scheduled' ? scheduledFor : undefined,
        expiryDate: sanitizeText(body.expiryDate, 40) || undefined,
        sourceName: sanitizeText(body.sourceName, 200) || 'Manual Admin Entry',
        dedupeKey,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      store.notifications = [created, ...store.notifications];
      saveStore(store);

      let campaign: NotificationCampaignRecord | undefined;
      let logs: NotificationDeliveryLogRecord[] = [];
      if (status === 'published') {
        const result = dispatchNotificationCampaign(created, 'immediate', actor);
        campaign = result.campaign;
        logs = result.logs;
      } else if (status === 'scheduled' && scheduledFor) {
        campaign = {
          id: `cmp-${crypto.randomUUID().slice(0, 10)}`,
          notificationId: created.id,
          title: created.title,
          category: created.category,
          mode: 'scheduled',
          status: 'scheduled',
          scheduledFor,
          targetSubscriberCount: getMatchingSubscribers(created.category).length,
          deliveredCount: 0,
          failedCount: 0,
          createdBy: actor,
          createdAt: nowIso,
        };
        store.campaigns = [campaign, ...store.campaigns].slice(0, 300);
        saveStore(store);
      }

      res.status(201).json({ notification: created, campaign, logs });
    });

    app.put('/api/admin/notifications/:id', requireAdmin, (req: AdminAuthedRequest, res) => {
      const id = sanitizeText(req.params.id, 128);
      const idx = store.notifications.findIndex((n) => n.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Notification not found.' });
        return;
      }

      const current = store.notifications[idx];
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
        string,
        unknown
      >;

      const title = 'title' in body ? sanitizeText(body.title, 240) : current.title;
      const description =
        'description' in body ? sanitizeText(body.description, 4000) : current.description;
      const category =
        typeof body.category === 'string' && VALID_CATEGORY_IDS.has(body.category)
          ? (body.category as NotificationCategoryId)
          : current.category;

      if (title.length < 3 || description.length < 5) {
        res.status(400).json({ error: 'Valid title and description are required.' });
        return;
      }

      const officialSourceUrl =
        'officialSourceUrl' in body
          ? sanitizeOptionalUrl(body.officialSourceUrl)
          : current.officialSourceUrl;
      const officialPdfUrl =
        'officialPdfUrl' in body
          ? sanitizeOptionalUrl(body.officialPdfUrl)
          : current.officialPdfUrl;
      const applicationUrl =
        'applicationUrl' in body
          ? sanitizeOptionalUrl(body.applicationUrl)
          : current.applicationUrl;
      const admitCardResultUrl =
        'admitCardResultUrl' in body
          ? sanitizeOptionalUrl(body.admitCardResultUrl)
          : current.admitCardResultUrl;
      const attachmentUrl =
        'attachmentUrl' in body ? sanitizeOptionalUrl(body.attachmentUrl) : current.attachmentUrl;

      const updated: NotificationRecord = {
        ...current,
        slug: current.slug || makeNotificationSlug(title, current.id),
        title,
        description,
        category,
        jobCategory:
          'jobCategory' in body
            ? typeof body.jobCategory === 'string' && VALID_JOB_CATEGORY_IDS.has(body.jobCategory)
              ? (body.jobCategory as JobAlertCategoryId)
              : undefined
            : current.jobCategory,
        department:
          'department' in body
            ? sanitizeText(body.department, 200) || undefined
            : current.department,
        district:
          'district' in body
            ? sanitizeText(body.district, 80) || undefined
            : current.district,
        eligibility:
          'eligibility' in body
            ? sanitizeText(body.eligibility, 500) || undefined
            : current.eligibility,
        qualification:
          'qualification' in body
            ? sanitizeText(body.qualification, 300) || undefined
            : current.qualification,
        ageLimit:
          'ageLimit' in body
            ? sanitizeText(body.ageLimit, 200) || undefined
            : current.ageLimit,
        vacancyInfo:
          'vacancyInfo' in body
            ? sanitizeText(body.vacancyInfo, 200) || undefined
            : current.vacancyInfo,
        applicationStartDate:
          'applicationStartDate' in body
            ? sanitizeText(body.applicationStartDate, 40) || undefined
            : current.applicationStartDate,
        lastDate:
          'lastDate' in body ? sanitizeText(body.lastDate, 40) || undefined : current.lastDate,
        examDate:
          'examDate' in body ? sanitizeText(body.examDate, 60) || undefined : current.examDate,
        importantDates:
          'importantDates' in body
            ? sanitizeText(body.importantDates, 1000) || undefined
            : current.importantDates,
        importantInstructions:
          'importantInstructions' in body
            ? sanitizeText(body.importantInstructions, 2000) || undefined
            : current.importantInstructions,
        applicationFee:
          'applicationFee' in body
            ? sanitizeText(body.applicationFee, 300) || undefined
            : current.applicationFee,
        officialSourceUrl,
        officialPdfUrl,
        uploadedPdfName:
          'uploadedPdfName' in body
            ? sanitizeText(body.uploadedPdfName, 160) || undefined
            : current.uploadedPdfName,
        applicationUrl,
        admitCardResultUrl,
        attachmentUrl,
        isLatest: 'isLatest' in body ? body.isLatest === true : current.isLatest,
        isImportant: 'isImportant' in body ? body.isImportant === true : current.isImportant,
        publishDate:
          'publishDate' in body
            ? sanitizeText(body.publishDate, 40) || undefined
            : current.publishDate,
        expiryDate:
          'expiryDate' in body
            ? sanitizeText(body.expiryDate, 40) || undefined
            : current.expiryDate,
        scheduledFor:
          'scheduledFor' in body
            ? sanitizeText(body.scheduledFor, 40) || undefined
            : current.scheduledFor,
        updatedAt: new Date().toISOString(),
      };

      store.notifications[idx] = updated;
      saveStore(store);
      res.json({ notification: updated });
    });

    app.post('/api/admin/notifications/:id/action', requireAdmin, (req: AdminAuthedRequest, res) => {
      const id = sanitizeText(req.params.id, 128);
      const idx = store.notifications.findIndex((n) => n.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Notification not found.' });
        return;
      }

      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
        string,
        unknown
      >;
      const action = sanitizeText(body.action, 40);
      const current = store.notifications[idx];
      const actor = req.adminActor || 'Admin';
      const nowIso = new Date().toISOString();

      let updated: NotificationRecord = { ...current, updatedAt: nowIso };
      let campaign: NotificationCampaignRecord | undefined;
      let logs: NotificationDeliveryLogRecord[] = [];

      switch (action) {
        case 'verify': {
          updated = {
            ...current,
            verificationStatus: 'verified',
            status: current.status === 'pending_verification' ? 'draft' : current.status,
            updatedAt: nowIso,
          };
          break;
        }
        case 'approve': {
          if (current.status === 'approved') {
            res.status(409).json({ error: 'This notification is already Approved.' });
            return;
          }
          if (current.status === 'published') {
            res.status(409).json({ error: 'This notification is already Published Live.' });
            return;
          }
          updated = {
            ...current,
            verificationStatus: 'verified',
            status: 'approved',
            approvedBy: actor,
            updatedAt: nowIso,
          };
          break;
        }
        case 'publish': {
          if (current.status === 'published') {
            res.status(409).json({
              error: 'This notification is already Published Live. Use "Send Again" to re-broadcast.',
            });
            return;
          }
          if (current.verificationStatus !== 'verified') {
            res.status(400).json({
              error:
                current.verificationStatus === 'rejected'
                  ? 'Rejected notifications cannot be published.'
                  : 'Verify the official source (or Approve) before publishing this notification live.',
            });
            return;
          }
          updated = {
            ...current,
            verificationStatus: 'verified',
            status: 'published',
            approvedBy: current.approvedBy || actor,
            publishDate: current.publishDate || nowIso.slice(0, 10),
            publishedAt: nowIso,
            scheduledFor: undefined,
            updatedAt: nowIso,
          };
          store.notifications[idx] = updated;
          saveStore(store);
          const result = dispatchNotificationCampaign(updated, 'immediate', actor);
          campaign = result.campaign;
          logs = result.logs;
          res.json({ notification: updated, campaign, logs });
          return;
        }
        case 'schedule': {
          const scheduledFor = sanitizeText(body.scheduledFor, 40);
          if (!scheduledFor || Number.isNaN(Date.parse(scheduledFor))) {
            res.status(400).json({ error: 'Please choose a valid schedule date and time.' });
            return;
          }
          updated = {
            ...current,
            verificationStatus: 'verified',
            status: 'scheduled',
            approvedBy: current.approvedBy || actor,
            scheduledFor,
            updatedAt: nowIso,
          };
          campaign = {
            id: `cmp-${crypto.randomUUID().slice(0, 10)}`,
            notificationId: updated.id,
            title: updated.title,
            category: updated.category,
            mode: 'scheduled',
            status: 'scheduled',
            scheduledFor,
            targetSubscriberCount: getMatchingSubscribers(updated.category).length,
            deliveredCount: 0,
            failedCount: 0,
            createdBy: actor,
            createdAt: nowIso,
          };
          store.campaigns = [campaign, ...store.campaigns].slice(0, 300);
          break;
        }
        case 'unpublish': {
          updated = {
            ...current,
            status: 'draft',
            scheduledFor: undefined,
            updatedAt: nowIso,
          };
          break;
        }
        case 'expire': {
          updated = {
            ...current,
            status: 'expired',
            expiryDate: current.expiryDate || nowIso.slice(0, 10),
            updatedAt: nowIso,
          };
          break;
        }
        case 'archive': {
          updated = {
            ...current,
            status: 'archived',
            updatedAt: nowIso,
          };
          break;
        }
        case 'reject': {
          updated = {
            ...current,
            verificationStatus: 'rejected',
            status: 'archived',
            updatedAt: nowIso,
          };
          break;
        }
        case 'resend': {
          if (current.status !== 'published' || current.verificationStatus !== 'verified') {
            res.status(400).json({
              error: 'Only verified & published notifications can be sent again.',
            });
            return;
          }
          const result = dispatchNotificationCampaign(current, 'resend', actor);
          campaign = result.campaign;
          logs = result.logs;
          res.json({ notification: current, campaign, logs });
          return;
        }
        default: {
          res.status(400).json({ error: 'Unsupported notification action.' });
          return;
        }
      }

      store.notifications[idx] = updated;
      saveStore(store);
      res.json({ notification: updated, campaign, logs });
    });

    app.delete('/api/admin/notifications/:id', requireAdmin, (req, res) => {
      const id = sanitizeText(req.params.id, 128);
      const idx = store.notifications.findIndex((n) => n.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Notification not found.' });
        return;
      }
      store.notifications.splice(idx, 1);
      saveStore(store);
      res.json({ deletedId: id });
    });

    // Secure Admin PDF upload (validates %PDF- header, max 5MB, path confinement)
    app.post(
      '/api/admin/notifications/upload-pdf',
      requireAdmin,
      express.json({ limit: '8mb' }),
      (req, res) => {
        const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
          string,
          unknown
        >;
        const rawName = sanitizeText(body.fileName, 140) || 'official-notification.pdf';
        const rawBase64 = typeof body.base64Data === 'string' ? body.base64Data.trim() : '';

        if (!rawName.toLowerCase().endsWith('.pdf')) {
          res.status(400).json({ error: 'Only .pdf files are allowed.' });
          return;
        }
        if (!rawBase64) {
          res.status(400).json({ error: 'PDF file content is required.' });
          return;
        }

        const cleanedBase64 = rawBase64.replace(/^data:application\/pdf;base64,/i, '');
        const buffer = Buffer.from(cleanedBase64, 'base64');
        if (buffer.length < 16 || buffer.length > MAX_PDF_UPLOAD_BYTES) {
          res.status(400).json({ error: 'PDF file must be between 16 bytes and 5 MB.' });
          return;
        }
        if (buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
          res.status(400).json({ error: 'Invalid PDF file header. Upload a genuine PDF document.' });
          return;
        }

        try {
          if (!fs.existsSync(pdfUploadDir)) {
            fs.mkdirSync(pdfUploadDir, { recursive: true });
          }
          const storedName = `pdf-${crypto.randomUUID().slice(0, 12)}.pdf`;
          const targetPath = path.resolve(pdfUploadDir, storedName);
          if (!targetPath.startsWith(pdfUploadDir + path.sep)) {
            res.status(400).json({ error: 'Invalid upload destination.' });
            return;
          }
          fs.writeFileSync(targetPath, buffer);
          const safeDisplayName = rawName.replace(/[^a-zA-Z0-9._\-\s]/g, '').slice(0, 120) || storedName;
          res.status(201).json({
            url: `/api/public/notifications/pdf/${storedName}`,
            fileName: safeDisplayName,
            sizeBytes: buffer.length,
          });
        } catch (err) {
          console.error('PDF upload failed:', err);
          res.status(500).json({ error: 'Failed to store uploaded PDF.' });
        }
      }
    );

    // Category visibility management
    app.patch('/api/admin/notifications/categories/:categoryId', requireAdmin, (req, res) => {
      const categoryId = sanitizeText(req.params.categoryId, 80);
      if (!VALID_CATEGORY_IDS.has(categoryId)) {
        res.status(404).json({ error: 'Notification category not found.' });
        return;
      }
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
        string,
        unknown
      >;
      if (typeof body.active !== 'boolean') {
        res.status(400).json({ error: 'active boolean is required.' });
        return;
      }
      store.categoryOverrides = {
        ...(store.categoryOverrides || {}),
        [categoryId]: body.active,
      };
      saveStore(store);
      res.json({ categories: getManagedCategories() });
    });

    // --- PHASE 4: AUTOMATIC GOVERNMENT SOURCE DISCOVERY ROUTES ---

    app.post('/api/admin/notifications/sources', requireAdmin, (req, res) => {
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
        string,
        unknown
      >;
      const name = sanitizeText(body.name, 160);
      const department = sanitizeText(body.department, 160) || undefined;
      const sourceType = body.sourceType as NotificationSourceType;
      const category = body.category as NotificationCategoryId;
      const jobCategory =
        typeof body.jobCategory === 'string' && VALID_JOB_CATEGORY_IDS.has(body.jobCategory)
          ? (body.jobCategory as JobAlertCategoryId)
          : undefined;

      if (name.length < 2) {
        res.status(400).json({ error: 'Source name must be at least 2 characters.' });
        return;
      }
      if (!VALID_SOURCE_TYPES.has(sourceType)) {
        res.status(400).json({ error: 'Select a valid source type.' });
        return;
      }
      if (!VALID_CATEGORY_IDS.has(category)) {
        res.status(400).json({ error: 'Select a valid notification category.' });
        return;
      }
      const urlCheck = validateOfficialSourceUrl(String(body.url || ''));
      if (urlCheck.ok === false) {
        res.status(400).json({ error: urlCheck.error });
        return;
      }

      const duplicate = store.sources.find(
        (s) => s.url.toLowerCase() === urlCheck.url.toLowerCase()
      );
      if (duplicate) {
        res.status(409).json({ error: 'This official source URL is already registered.' });
        return;
      }

      const nowIso = new Date().toISOString();
      const created: NotificationSourceRecord = {
        id: `src-${crypto.randomUUID().slice(0, 10)}`,
        name,
        department,
        sourceType,
        url: urlCheck.url,
        category,
        jobCategory,
        enabled: true,
        lastStatus: 'Registered — ready for server-side discovery check',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      store.sources = [created, ...store.sources];
      saveStore(store);
      res.status(201).json({ source: created });
    });

    app.patch('/api/admin/notifications/sources/:sourceId', requireAdmin, (req, res) => {
      const sourceId = sanitizeText(req.params.sourceId, 128);
      const idx = store.sources.findIndex((s) => s.id === sourceId);
      if (idx === -1) {
        res.status(404).json({ error: 'Source not found.' });
        return;
      }
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
        string,
        unknown
      >;
      store.sources[idx] = {
        ...store.sources[idx],
        enabled: typeof body.enabled === 'boolean' ? body.enabled : store.sources[idx].enabled,
        updatedAt: new Date().toISOString(),
      };
      saveStore(store);
      res.json({ source: store.sources[idx] });
    });

    app.delete('/api/admin/notifications/sources/:sourceId', requireAdmin, (req, res) => {
      const sourceId = sanitizeText(req.params.sourceId, 128);
      const idx = store.sources.findIndex((s) => s.id === sourceId);
      if (idx === -1) {
        res.status(404).json({ error: 'Source not found.' });
        return;
      }
      store.sources.splice(idx, 1);
      saveStore(store);
      res.json({ deletedSourceId: sourceId });
    });

    app.post(
      '/api/admin/notifications/sources/:sourceId/fetch',
      requireAdmin,
      async (req: AdminAuthedRequest, res) => {
        const sourceId = sanitizeText(req.params.sourceId, 128);
        const idx = store.sources.findIndex((s) => s.id === sourceId);
        if (idx === -1) {
          res.status(404).json({ error: 'Official source not found.' });
          return;
        }
        const source = store.sources[idx];
        const urlCheck = validateOfficialSourceUrl(source.url);
        if (urlCheck.ok === false) {
          res.status(400).json({ error: urlCheck.error });
          return;
        }

        const nowIso = new Date().toISOString();
        const actor = req.adminActor || 'Source Discovery';

        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 8000);
          let currentUrl = urlCheck.url;
          let response: globalThis.Response | null = null;
          for (let hops = 0; hops < 4; hops++) {
            const hopCheck = validateOfficialSourceUrl(currentUrl);
            if (hopCheck.ok === false) {
              clearTimeout(timeoutId);
              res.status(400).json({ error: 'Redirected to an unpermitted domain; fetch blocked.' });
              return;
            }
            response = await fetch(hopCheck.url, {
              method: 'GET',
              redirect: 'manual',
              signal: controller.signal,
              headers: {
                'User-Agent': 'NEHA-Enterprise-Alert-Discovery/1.0 (+https://nehaenterpriselkh.in)',
                Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, application/json;q=0.9, text/html;q=0.5',
              },
            });
            if (response.status >= 300 && response.status < 400) {
              const loc = response.headers.get('location');
              if (!loc) break;
              currentUrl = new URL(loc, hopCheck.url).toString();
              continue;
            }
            break;
          }
          clearTimeout(timeoutId);

          if (!response || !response.ok) {
            const statusMsg = `Official server returned HTTP ${response ? response.status : 'Error'}. Verify manually at the official URL.`;
            store.sources[idx] = {
              ...source,
              lastFetchedAt: nowIso,
              lastStatus: statusMsg,
              lastDiscoveredCount: 0,
              updatedAt: nowIso,
            };
            saveStore(store);
            res.json({
              source: store.sources[idx],
              discovered: [],
              skippedDuplicates: 0,
              message: statusMsg,
            });
            return;
          }

          const rawText = (await response.text()).slice(0, 512 * 1024);
          const parsedEntries = parseRssOrAtomFeed(rawText);

          if (parsedEntries.length === 0) {
            const statusMsg =
              'Official portal reached, but no standard RSS/Atom feed items were exposed. Please review the official link and enter verified updates manually.';
            store.sources[idx] = {
              ...source,
              lastFetchedAt: nowIso,
              lastStatus: statusMsg,
              lastDiscoveredCount: 0,
              updatedAt: nowIso,
            };
            saveStore(store);
            res.json({
              source: store.sources[idx],
              discovered: [],
              skippedDuplicates: 0,
              message: statusMsg,
            });
            return;
          }

          const discovered: NotificationRecord[] = [];
          let skippedDuplicates = 0;

          for (const entry of parsedEntries) {
            const dedupeKey = makeDedupeKey([
              source.id,
              entry.title,
              entry.link || source.url,
            ]);
            if (store.notifications.some((n) => n.dedupeKey === dedupeKey)) {
              skippedDuplicates += 1;
              continue;
            }

            // Strictly stored as Pending Verification — NEVER auto-published!
            const srcNotifId = `ntf-src-${crypto.randomUUID().slice(0, 10)}`;
            const pendingRecord: NotificationRecord = {
              id: srcNotifId,
              slug: makeNotificationSlug(entry.title, srcNotifId),
              title: entry.title,
              description: entry.description,
              category: source.category,
              jobCategory: source.jobCategory,
              department: source.department || source.name,
              officialSourceUrl: entry.link || source.url,
              verificationStatus: 'pending_verification',
              status: 'pending_verification',
              createdBy: `Auto Discovery (${actor})`,
              publishDate: entry.pubDate || undefined,
              sourceId: source.id,
              sourceName: source.name,
              dedupeKey,
              createdAt: nowIso,
              updatedAt: nowIso,
            };
            store.notifications = [pendingRecord, ...store.notifications];
            discovered.push(pendingRecord);
          }

          const statusMsg =
            discovered.length > 0
              ? `Discovered ${discovered.length} new item(s) saved as Pending Verification (${skippedDuplicates} duplicate(s) skipped).`
              : `Feed checked successfully — no new items (${skippedDuplicates} existing item(s) skipped).`;

          store.sources[idx] = {
            ...source,
            lastFetchedAt: nowIso,
            lastStatus: statusMsg,
            lastDiscoveredCount: discovered.length,
            updatedAt: nowIso,
          };
          saveStore(store);

          res.json({
            source: store.sources[idx],
            discovered,
            skippedDuplicates,
            message: statusMsg,
          });
        } catch (err) {
          const reason =
            err instanceof Error && err.name === 'AbortError'
              ? 'Official portal timed out after 8 seconds.'
              : 'Unable to fetch remote feed from server environment. Open the official portal link directly and add verified updates manually.';
          store.sources[idx] = {
            ...source,
            lastFetchedAt: nowIso,
            lastStatus: reason,
            lastDiscoveredCount: 0,
            updatedAt: nowIso,
          };
          saveStore(store);
          res.json({
            source: store.sources[idx],
            discovered: [],
            skippedDuplicates: 0,
            message: reason,
          });
        }
      }
    );

    // Admin-only SMTP connection check & test email route (reads secrets strictly from process.env)
    app.post(
      '/api/admin/notifications/test-email',
      requireAdmin,
      async (req: AdminAuthedRequest, res) => {
        const smtpCfg = getSmtpRuntimeConfig();
        if (!smtpCfg) {
          const cfg = getChannelConfig();
          const missing = cfg.setupRequirements?.email.missingKeys.join(', ') || 'SMTP_HOST, SMTP_USER, SMTP_PASS';
          res.status(400).json({
            error: `SMTP email is not fully configured yet. Missing server secret(s): ${missing}.`,
          });
          return;
        }

        const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
          string,
          unknown
        >;
        const mode = body.mode === 'send' ? 'send' : 'verify';
        const transporter = createSmtpTransporter(smtpCfg);

        try {
          if (mode === 'verify') {
            await transporter.verify();
            res.json({
              ok: true,
              message: `SMTP connection verified successfully (${smtpCfg.host}:${smtpCfg.port}). Email notifications are ready.`,
            });
            return;
          }

          const rawTo = typeof body.toEmail === 'string' && body.toEmail.trim() ? body.toEmail.trim() : smtpCfg.user;
          if (!isSafeEmailAddress(rawTo)) {
            res.status(400).json({ error: 'Enter a valid destination email address.' });
            return;
          }

          await transporter.sendMail({
            from: smtpCfg.from,
            to: rawTo,
            subject: '[NEHA ENTERPRISE] Test Notification — Email Channel Ready',
            text: [
              'NEHA ENTERPRISE, LAUKAHA — Email Notification Test',
              '',
              'This test email confirms that your SMTP server configuration is active and ready to deliver verified Government Job Alerts, Service Updates, and Price Change Notices to opted-in customers.',
              '',
              `Triggered by: ${req.adminActor || 'Admin'}`,
              `Timestamp: ${new Date().toISOString()}`,
            ].join('\n'),
            html: `
              <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;border:1px solid #dbeafe;border-radius:12px;overflow:hidden;background:#ffffff;color:#0f172a;">
                <div style="background:#0B1E4B;color:#ffffff;padding:16px 20px;">
                  <div style="font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:#67e8f9;font-weight:bold;">NEHA ENTERPRISE, LAUKAHA</div>
                  <h2 style="margin:6px 0 0;font-size:17px;color:#ffffff;">Email Notification System Ready</h2>
                </div>
                <div style="padding:18px 20px;font-size:14px;line-height:1.6;">
                  <p style="margin:0 0 12px;">Your configured SMTP server successfully delivered this test email from the NEHA ENTERPRISE Admin Notification Center.</p>
                  <p style="margin:0;font-size:12px;color:#64748b;">Triggered by ${escapeHtml(req.adminActor || 'Admin')} · ${escapeHtml(new Date().toISOString())}</p>
                </div>
              </div>
            `,
          });

          res.json({
            ok: true,
            message: `Test email sent successfully to ${rawTo}.`,
          });
        } catch (err) {
          const safeMsg =
            err instanceof Error
              ? err.message.replace(/password|pass|auth|secret/gi, '[redacted]').slice(0, 180)
              : 'Unable to connect to the configured SMTP server.';
          res.status(502).json({
            error: `SMTP check failed: ${safeMsg}`,
          });
        }
      }
    );
  }

  return {
    registerRoutes,
    createAutoPriceUpdateNotification,
    buildAdminDashboard,
    getPublishedNotifications,
  };
}
