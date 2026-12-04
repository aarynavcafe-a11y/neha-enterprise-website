import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import type {
  AdminCustomerRecord,
  AttachedDocumentMeta,
  BookingPricingSnapshot,
  BookingRequest,
  DeliveryRatesConfig,
  FulfillmentMode,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PricingApprovalStatus,
  PricingMasterItem,
  PricingType,
} from './server/types.d.ts';
import {
  SERVICES,
  computeCustomerPrice,
  createInitialDeliveryRates,
  createInitialPricingMaster,
  getDeliveryChargeForMode,
  isLiveApprovedStatus,
  toPublicDeliveryRates,
  toPublicPricingItem,
} from './server/catalog.mjs';
import { createNotificationEngine } from './serverNotifications.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const DIST_DIR = path.resolve(__dirname, 'dist');
const HAS_PROD_BUILD = fs.existsSync(path.resolve(DIST_DIR, 'index.html'));
const IS_DEV_LIFECYCLE = process.env.npm_lifecycle_event === 'dev';
const IS_PROD =
  process.env.NODE_ENV === 'production' || (!IS_DEV_LIFECYCLE && HAS_PROD_BUILD);

function resolveWritableDataDir(): string {
  const preferred = path.resolve(__dirname, 'data');
  try {
    if (!fs.existsSync(preferred)) {
      fs.mkdirSync(preferred, { recursive: true });
    }
    fs.accessSync(preferred, fs.constants.W_OK);
    return preferred;
  } catch {
    const fallback = path.resolve(os.tmpdir(), 'neha-enterprise-data');
    try {
      if (!fs.existsSync(fallback)) {
        fs.mkdirSync(fallback, { recursive: true });
      }
    } catch {
      // Ignore if tmpdir creation fails; callers handle write errors gracefully
    }
    return fallback;
  }
}

// Confined local server JSON store (Phase 1 local persistence; ready to swap for Firebase/SQL)
const DATA_DIR = resolveWritableDataDir();
const STORE_FILE = path.resolve(DATA_DIR, 'neha-phase1-store.json');

// HMAC signing secret for in-memory Bearer admin session tokens (8h expiry)
const ENV_SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.trim().length >= 16
    ? process.env.ADMIN_SESSION_SECRET.trim()
    : null;

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

interface AdminCredentialRecord {
  salt: string;
  hash: string;
  createdAt: string;
  label: string;
}

interface PersistedStore {
  version: number;
  sessionSecret?: string;
  adminCredential: AdminCredentialRecord | null;
  pricingItems: PricingMasterItem[];
  deliveryRates: DeliveryRatesConfig;
  bookings: BookingRequest[];
}

const VALID_FULFILLMENT_MODES: FulfillmentMode[] = [
  'visit_shop',
  'home_pickup',
  'home_delivery',
  'home_pickup_delivery',
];

const VALID_PAYMENT_METHODS: PaymentMethod[] = [
  'shop_cash',
  'shop_upi',
  'doorstep_cash',
  'doorstep_upi',
];

const VALID_PAYMENT_STATUSES: PaymentStatus[] = ['pending', 'paid', 'partially_paid', 'refunded'];

const VALID_ORDER_STATUSES: OrderStatus[] = [
  'booking_received',
  'price_confirmed',
  'documents_received',
  'work_in_progress',
  'completed',
  'ready_for_handover',
  'delivered',
  'closed',
];

const VALID_PRICING_TYPES: PricingType[] = ['fixed', 'starting', 'custom_quotation'];

const VALID_PRICING_STATUSES: PricingApprovalStatus[] = [
  'not_finalized',
  'draft',
  'pending_approval',
  'approved',
  'published',
];

function ensureStoreDirectory() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function mergePricingWithSeed(existing: PricingMasterItem[]): PricingMasterItem[] {
  const seed = createInitialPricingMaster();
  const byId = new Map(existing.map((item) => [item.id, item]));
  return seed.map((seedItem) => byId.get(seedItem.id) || seedItem);
}

function loadStore(): PersistedStore {
  ensureStoreDirectory();
  if (!fs.existsSync(STORE_FILE)) {
    const initial: PersistedStore = {
      version: 1,
      sessionSecret: crypto.randomBytes(32).toString('hex'),
      adminCredential: null,
      pricingItems: createInitialPricingMaster(),
      deliveryRates: createInitialDeliveryRates(),
      bookings: [],
    };
    saveStore(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PersistedStore>;
    const existingSecret =
      typeof parsed.sessionSecret === 'string' && parsed.sessionSecret.length >= 32
        ? parsed.sessionSecret
        : crypto.randomBytes(32).toString('hex');
    const store: PersistedStore = {
      version: 1,
      sessionSecret: existingSecret,
      adminCredential: parsed.adminCredential || null,
      pricingItems: Array.isArray(parsed.pricingItems)
        ? mergePricingWithSeed(parsed.pricingItems)
        : createInitialPricingMaster(),
      deliveryRates: parsed.deliveryRates || createInitialDeliveryRates(),
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
    };
    if (!parsed.sessionSecret) {
      saveStore(store);
    }
    return store;
  } catch {
    const fallback: PersistedStore = {
      version: 1,
      sessionSecret: crypto.randomBytes(32).toString('hex'),
      adminCredential: null,
      pricingItems: createInitialPricingMaster(),
      deliveryRates: createInitialDeliveryRates(),
      bookings: [],
    };
    saveStore(fallback);
    return fallback;
  }
}

function saveStore(store: PersistedStore) {
  try {
    ensureStoreDirectory();
    const tmpFile = `${STORE_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), 'utf-8');
    fs.renameSync(tmpFile, STORE_FILE);
  } catch (err) {
    console.error('Failed to persist phase1 store:', err);
  }
}

let store = loadStore();
const DERIVED_PASSCODE_SECRET = process.env.ADMIN_PASSCODE?.trim()
  ? crypto
      .createHmac('sha256', 'neha-enterprise-admin-session-v1')
      .update(process.env.ADMIN_PASSCODE.trim())
      .digest('hex')
  : null;
const SESSION_SECRET =
  ENV_SESSION_SECRET ||
  DERIVED_PASSCODE_SECRET ||
  store.sessionSecret ||
  crypto.randomBytes(32).toString('hex');

// Simple in-memory login rate limiter (15 tries / 15 min per IP)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const existing = loginAttempts.get(ip);
  if (!existing || existing.resetAt < now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (existing.count >= 15) {
    return false;
  }
  existing.count += 1;
  return true;
}

function getEnvAdminPasscode(): string | null {
  const val = process.env.ADMIN_PASSCODE?.trim();
  return val && val.length > 0 ? val : null;
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) {
    // Still perform constant-time work against a dummy buffer of equal length
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyAdminPassword(candidate: string): boolean {
  const envPass = getEnvAdminPasscode();
  if (envPass) {
    return timingSafeTextEqual(candidate, envPass);
  }
  if (!store.adminCredential) {
    return false;
  }
  const { hash } = hashPassword(candidate, store.adminCredential.salt);
  return timingSafeTextEqual(hash, store.adminCredential.hash);
}

interface AdminTokenPayload {
  role: 'admin';
  actor: string;
  iat: number;
  exp: number;
}

function signAdminToken(actor: string): string {
  const payload: AdminTokenPayload = {
    role: 'admin',
    actor,
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAdminToken(token: string): AdminTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  if (!timingSafeTextEqual(sig, expected)) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf-8')
    ) as AdminTokenPayload;
    if (payload.role !== 'admin' || typeof payload.exp !== 'number' || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  adminActor?: string;
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifyAdminToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }
  req.adminActor = payload.actor;
  next();
}

function sanitizeString(val: unknown, maxLen = 200): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function parseOptionalNonNegativeNumber(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0 || num > 10_000_000) return null;
  return Math.round(num * 100) / 100;
}

function generateUniqueBookingId(): string {
  const year = new Date().getFullYear();
  const existingIds = new Set(store.bookings.map((b) => b.refId));
  for (let i = 0; i < 30; i += 1) {
    const num = crypto.randomInt(1000, 9999);
    const candidate = `NE-${year}-${num}`;
    if (!existingIds.has(candidate)) return candidate;
  }
  return `NE-${year}-${Date.now().toString().slice(-5)}`;
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '******';
  return `******${digits.slice(-4)}`;
}

function aggregateCustomers(bookings: BookingRequest[]): AdminCustomerRecord[] {
  const map = new Map<string, AdminCustomerRecord>();
  for (const b of bookings) {
    const key = b.phone;
    const existing = map.get(key);
    const est = b.pricing?.estimatedTotal ?? 0;
    const paid = b.amountPaid ?? 0;
    if (!existing) {
      map.set(key, {
        phone: b.phone,
        name: b.customerName,
        location: b.location,
        address: b.address,
        pinCode: b.pinCode,
        landmark: b.landmark,
        totalBookings: 1,
        totalPaid: paid,
        totalEstimatedValue: est,
        lastBookingAt: b.createdAt,
      });
    } else {
      existing.totalBookings += 1;
      existing.totalPaid += paid;
      existing.totalEstimatedValue += est;
      if (b.createdAt > existing.lastBookingAt) {
        existing.lastBookingAt = b.createdAt;
        existing.name = b.customerName;
        existing.location = b.location;
        if (b.address) existing.address = b.address;
        if (b.pinCode) existing.pinCode = b.pinCode;
        if (b.landmark) existing.landmark = b.landmark;
      }
    }
  }
  return Array.from(map.values()).sort((a, b) => b.lastBookingAt.localeCompare(a.lastBookingAt));
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers & custom-domain HTTPS enforcement for PWA installability
  const CANONICAL_HTTPS_HOSTS = new Set(['nehaenterpriselkh.in', 'www.nehaenterpriselkh.in']);
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
    const rawHost = String(req.headers.host || '').toLowerCase().split(':')[0];

    if (
      IS_PROD &&
      CANONICAL_HTTPS_HOSTS.has(rawHost) &&
      (forwardedProto === 'http' || rawHost === 'www.nehaenterpriselkh.in')
    ) {
      res.redirect(301, `https://nehaenterpriselkh.in${req.originalUrl}`);
      return;
    }

    if (IS_PROD && (req.secure || forwardedProto === 'https')) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    }

    next();
  });

  app.use(express.json({ limit: '256kb' }));

  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    next();
  });

  const notificationEngine = createNotificationEngine(DATA_DIR);
  notificationEngine.registerRoutes(app, requireAdmin);

  // Dynamic XML Sitemap for Google Search & Bihar Job/Education Update SEO indexing
  app.get('/sitemap.xml', (_req, res) => {
    const origin = 'https://nehaenterpriselkh.in';
    const today = new Date().toISOString().slice(0, 10);
    const sectionSlugs = [
      'latest-updates',
      'government-jobs',
      'private-jobs',
      'admit-cards',
      'results',
      'answer-keys',
      'admissions',
      'scholarships',
      'entrance-exams',
      'board-exams',
      'university-updates',
      'competitive-exams',
      'employment-news',
      'government-schemes',
    ];
    const published = notificationEngine.getPublishedNotifications();
    const escapeXml = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    const urls = [
      { loc: `${origin}/`, lastmod: today, changefreq: 'daily', priority: '1.0' },
      { loc: `${origin}/job-education-update`, lastmod: today, changefreq: 'daily', priority: '0.95' },
      ...sectionSlugs.map((slug) => ({
        loc: `${origin}/job-education-update/${slug}`,
        lastmod: today,
        changefreq: 'daily',
        priority: '0.85',
      })),
      ...published.slice(0, 200).map((item) => ({
        loc: `${origin}/update/${encodeURIComponent(item.slug || item.id)}`,
        lastmod: (item.updatedAt || item.publishedAt || today).slice(0, 10),
        changefreq: 'weekly',
        priority: '0.8',
      })),
    ];

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map(
        (u) =>
          `  <url><loc>${escapeXml(u.loc)}</loc><lastmod>${escapeXml(u.lastmod)}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`
      ),
      '</urlset>',
    ].join('\n');

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=900');
    res.send(xml);
  });

  // --- PUBLIC ROUTES (Never expose draft prices or private customer records) ---

  app.get('/health', (_req, res) => {
    res.status(200).json({ ok: true });
  });

  app.get('/healthz', (_req, res) => {
    res.status(200).json({ ok: true });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      storageMode: 'local_server_json',
      cloudBackendConnected: false,
      paymentGatewayConnected: false,
    });
  });

  const CREDENTIALS_FILE = path.resolve(DATA_DIR, 'neha-business-credentials.json');
  const DEFAULT_CREDENTIALS = {
    businessName: 'NEHA ENTERPRISE, LAUKAHA',
    businessLocation: 'Laukaha, Madhubani, Bihar, India',
    udyamRegistrationNumber: 'UDYAM-BR-20-0056754',
    cscVleId: '527153690016',
  };

  function loadBusinessCredentials() {
    try {
      if (!fs.existsSync(CREDENTIALS_FILE)) {
        if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
        fs.writeFileSync(CREDENTIALS_FILE, JSON.stringify(DEFAULT_CREDENTIALS, null, 2), 'utf8');
        return { ...DEFAULT_CREDENTIALS };
      }
      const raw = fs.readFileSync(CREDENTIALS_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      return {
        businessName:
          sanitizeString(parsed.businessName, 140) || DEFAULT_CREDENTIALS.businessName,
        businessLocation:
          sanitizeString(parsed.businessLocation, 200) || DEFAULT_CREDENTIALS.businessLocation,
        udyamRegistrationNumber:
          sanitizeString(parsed.udyamRegistrationNumber, 60) ||
          DEFAULT_CREDENTIALS.udyamRegistrationNumber,
        cscVleId: sanitizeString(parsed.cscVleId, 60) || DEFAULT_CREDENTIALS.cscVleId,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : undefined,
        updatedBy: typeof parsed.updatedBy === 'string' ? parsed.updatedBy : undefined,
      };
    } catch {
      return { ...DEFAULT_CREDENTIALS };
    }
  }

  let businessCredentials = loadBusinessCredentials();

  app.get('/api/public/business-credentials', (_req, res) => {
    res.json({ credentials: businessCredentials });
  });

  app.put('/api/admin/business-credentials', requireAdmin, (req: AuthedRequest, res) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const businessName = sanitizeString(body.businessName, 140);
    const businessLocation = sanitizeString(body.businessLocation, 200);
    const udyamRegistrationNumber = sanitizeString(body.udyamRegistrationNumber, 60);
    const cscVleId = sanitizeString(body.cscVleId, 60);

    if (businessName.length < 2) {
      res.status(400).json({ error: 'Business Name must be at least 2 characters.' });
      return;
    }
    if (businessLocation.length < 3) {
      res.status(400).json({ error: 'Business Location must be at least 3 characters.' });
      return;
    }
    if (udyamRegistrationNumber.length < 4) {
      res.status(400).json({ error: 'Enter a valid Udyam Registration Number.' });
      return;
    }
    if (cscVleId.length < 4) {
      res.status(400).json({ error: 'Enter a valid CSC Registration / VLE ID.' });
      return;
    }

    const updated = {
      businessName,
      businessLocation,
      udyamRegistrationNumber,
      cscVleId,
      updatedAt: new Date().toISOString(),
      updatedBy: req.adminActor || 'Admin',
    };

    try {
      if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
      const tmp = `${CREDENTIALS_FILE}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(updated, null, 2), 'utf8');
      fs.renameSync(tmp, CREDENTIALS_FILE);
      businessCredentials = updated;
      res.json({ credentials: businessCredentials });
    } catch {
      res.status(500).json({ error: 'Unable to save business credentials on server.' });
    }
  });

  app.get('/api/public/pricing', (_req, res) => {
    res.json({
      items: store.pricingItems.map(toPublicPricingItem),
      deliveryRates: toPublicDeliveryRates(store.deliveryRates),
    });
  });

  app.post('/api/bookings', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const serviceId = sanitizeString(body.serviceId, 80);
    const pricingItemId = sanitizeString(body.pricingItemId, 80);
    const customerName = sanitizeString(body.customerName, 80);
    const phoneDigits = sanitizeString(body.phone, 20).replace(/\D/g, '');
    const location = sanitizeString(body.location, 140);
    const address = sanitizeString(body.address, 260);
    const pinCode = sanitizeString(body.pinCode, 10).replace(/\D/g, '');
    const landmark = sanitizeString(body.landmark, 140);
    const preferredDate = sanitizeString(body.preferredDate, 30);
    const preferredTime = sanitizeString(body.preferredTime, 50);
    const notes = sanitizeString(body.notes, 400);
    const fulfillmentMode = sanitizeString(body.fulfillmentMode, 40) as FulfillmentMode;
    const paymentMethod = sanitizeString(body.paymentMethod, 40) as PaymentMethod;

    const service = SERVICES.find((s) => s.id === serviceId);
    if (!service) {
      res.status(400).json({ error: 'Selected service does not exist.' });
      return;
    }
    if (customerName.length < 2) {
      res.status(400).json({ error: 'Please enter a valid customer name.' });
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
      return;
    }
    if (!VALID_FULFILLMENT_MODES.includes(fulfillmentMode)) {
      res.status(400).json({ error: 'Invalid pickup/delivery option selected.' });
      return;
    }
    if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
      res.status(400).json({ error: 'Invalid payment method selected.' });
      return;
    }

    const needsAddress = fulfillmentMode !== 'visit_shop';
    if (needsAddress) {
      if (address.length < 5) {
        res.status(400).json({ error: 'Complete address is required for Home Pickup / Delivery.' });
        return;
      }
      if (!/^\d{6}$/.test(pinCode)) {
        res.status(400).json({ error: 'Valid 6-digit PIN code is required for doorstep service.' });
        return;
      }
      if (landmark.length < 2) {
        res.status(400).json({ error: 'Landmark is required for doorstep pickup or delivery.' });
        return;
      }
    } else if (location.length < 2 && address.length < 2) {
      res.status(400).json({ error: 'Please enter your village, ward, or address.' });
      return;
    }

    // Sanitize optional document filename metadata only (no binary storage in Phase 1)
    let attachedDocs: AttachedDocumentMeta[] | undefined;
    if (Array.isArray(body.attachedDocs)) {
      const cleaned = body.attachedDocs
        .slice(0, 8)
        .map((doc) => {
          const item = doc as Record<string, unknown>;
          const name = sanitizeString(item?.name, 120);
          const sizeKb = Math.max(1, Math.min(50000, Number(item?.sizeKb) || 1));
          return name ? { name, sizeKb } : null;
        })
        .filter((d): d is AttachedDocumentMeta => d !== null);
      if (cleaned.length > 0) attachedDocs = cleaned;
    }

    // Server-side authoritative pricing calculation (STRICTLY approved prices only)
    const matchedMaster =
      store.pricingItems.find((p) => p.id === pricingItemId && p.serviceId === service.id) ||
      store.pricingItems.find((p) => p.serviceId === service.id);

    const publicItem = matchedMaster ? toPublicPricingItem(matchedMaster) : null;
    const publicDelivery = toPublicDeliveryRates(store.deliveryRates);
    const deliveryCalc = getDeliveryChargeForMode(fulfillmentMode, publicDelivery);

    const serviceCharge = publicItem?.isApproved ? publicItem.serviceCharge : null;
    const govtFee = publicItem?.isApproved ? publicItem.govtFee : null;
    const additionalCharges = publicItem?.isApproved ? publicItem.additionalCharges : 0;

    let estimatedTotal: number | null = null;
    if (serviceCharge !== null) {
      const base = computeCustomerPrice(serviceCharge, govtFee, additionalCharges) ?? 0;
      const deliveryAdd = deliveryCalc.confirmed && deliveryCalc.charge !== null ? deliveryCalc.charge : 0;
      estimatedTotal = base + deliveryAdd;
    }

    const pricingSnapshot: BookingPricingSnapshot = {
      pricingItemId: publicItem?.id || service.id,
      pricingItemLabelEn: publicItem?.itemName.en || service.name.en,
      pricingItemLabelHi: publicItem?.itemName.hi || service.name.hi,
      pricingType: publicItem?.pricingType || 'custom_quotation',
      priceConfirmedByAdmin: Boolean(publicItem?.isApproved),
      serviceCharge,
      govtFee,
      govtFeeApplicable: Boolean(publicItem?.govtFeeApplicable),
      govtFeeNoteEn: publicItem?.govtFeeNote?.en,
      govtFeeNoteHi: publicItem?.govtFeeNote?.hi,
      additionalCharges,
      pickupDeliveryCharge: deliveryCalc.charge,
      deliveryChargeConfirmed: deliveryCalc.confirmed,
      estimatedTotal,
    };

    const nowIso = new Date().toISOString();
    const refId = generateUniqueBookingId();
    const booking: BookingRequest = {
      refId,
      serviceId: service.id,
      deskId: service.category,
      serviceNameEn: service.name.en,
      serviceNameHi: service.name.hi,
      pricingItemId: pricingSnapshot.pricingItemId,
      pricingItemLabelEn: pricingSnapshot.pricingItemLabelEn,
      pricingItemLabelHi: pricingSnapshot.pricingItemLabelHi,
      customerName,
      phone: phoneDigits,
      location: location || address,
      address: address || location,
      pinCode: pinCode || undefined,
      landmark: landmark || undefined,
      preferredDate: preferredDate || undefined,
      preferredTime: preferredTime || undefined,
      mode: fulfillmentMode === 'visit_shop' ? 'centre' : 'doorstep',
      fulfillmentMode,
      paymentMethod,
      paymentStatus: 'pending',
      amountPaid: 0,
      pricing: pricingSnapshot,
      notes,
      attachedDocs,
      createdAt: nowIso,
      updatedAt: nowIso,
      status: 'booking_received',
      statusHistory: [
        {
          status: 'booking_received',
          timestamp: nowIso,
          updatedBy: 'Customer Booking',
          note: 'Order created via NEHA ENTERPRISE website/PWA.',
        },
      ],
      syncSource: 'server',
    };

    store.bookings = [booking, ...store.bookings];
    saveStore(store);

    res.status(201).json({ booking });
  });

  // Public single-order lookup by exact Booking ID (never lists all bookings or leaks full PII)
  app.get('/api/bookings/track', (req, res) => {
    const bookingId = sanitizeString(req.query.bookingId, 40).toUpperCase();
    const phoneParam = sanitizeString(req.query.phone, 20).replace(/\D/g, '');
    if (!bookingId || bookingId.length < 6) {
      res.status(400).json({ error: 'Please provide an exact Booking ID (e.g. NE-2026-1234).' });
      return;
    }

    const found = store.bookings.find((b) => b.refId.toUpperCase() === bookingId);
    if (!found) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    const phoneVerified = phoneParam.length === 10 && phoneParam === found.phone;
    const safeBooking: BookingRequest = phoneVerified
      ? found
      : {
          ...found,
          phone: maskPhone(found.phone),
          location: 'Verified at NEHA ENTERPRISE desk',
          address: found.address ? 'Provided (verified at NEHA ENTERPRISE desk)' : undefined,
          pinCode: undefined,
          landmark: undefined,
          notes: '',
          attachedDocs: undefined,
        };

    res.json({ booking: safeBooking, phoneVerified });
  });

  // --- ADMIN AUTHENTICATION ROUTES ---

  app.get('/api/admin/auth/status', (_req, res) => {
    const envConfigured = Boolean(getEnvAdminPasscode());
    const claimed = Boolean(store.adminCredential);
    res.json({
      configured: envConfigured || claimed,
      source: envConfigured ? 'env_secret' : claimed ? 'first_run_claimed' : 'unconfigured',
    });
  });

  app.post('/api/admin/auth/bootstrap', (req, res) => {
    if (getEnvAdminPasscode() || store.adminCredential) {
      res.status(409).json({
        error: 'Admin passcode is already configured. Please sign in with your passcode.',
      });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    const adminName = sanitizeString(body.adminName, 60) || 'Chandan Kumar Sinha (Proprietor)';

    if (passcode.length < 8 || passcode.length > 72) {
      res.status(400).json({ error: 'Admin passcode must be between 8 and 72 characters.' });
      return;
    }

    const { salt, hash } = hashPassword(passcode);
    store.adminCredential = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
      label: adminName,
    };
    saveStore(store);

    const token = signAdminToken(adminName);
    res.status(201).json({
      token,
      actor: adminName,
      expiresInSeconds: Math.floor(SESSION_TTL_MS / 1000),
    });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkLoginRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes.' });
      return;
    }
    if (!getEnvAdminPasscode() && !store.adminCredential) {
      res.status(400).json({ error: 'Admin setup has not been completed yet.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    if (!passcode || !verifyAdminPassword(passcode)) {
      res.status(401).json({ error: 'Incorrect admin passcode.' });
      return;
    }

    const actor = store.adminCredential?.label || 'NEHA ENTERPRISE Admin';
    const token = signAdminToken(actor);
    res.json({
      token,
      actor,
      expiresInSeconds: Math.floor(SESSION_TTL_MS / 1000),
    });
  });

  // --- PROTECTED ADMIN-ONLY ROUTES ---

  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    res.json({
      pricingItems: store.pricingItems,
      deliveryRates: store.deliveryRates,
      bookings: store.bookings,
      customers: aggregateCustomers(store.bookings),
      storageMode: 'local_server_json',
      cloudBackendConnected: false,
      paymentGatewayConnected: false,
    });
  });

  app.put('/api/admin/pricing/:itemId', requireAdmin, (req: AuthedRequest, res) => {
    const itemId = sanitizeString(req.params.itemId, 80);
    const idx = store.pricingItems.findIndex((p) => p.id === itemId);
    if (idx === -1) {
      res.status(404).json({ error: 'Pricing item not found.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const current = store.pricingItems[idx];

    const serviceCharge =
      'serviceCharge' in body
        ? parseOptionalNonNegativeNumber(body.serviceCharge)
        : current.serviceCharge;
    const govtFee =
      'govtFee' in body ? parseOptionalNonNegativeNumber(body.govtFee) : current.govtFee;
    const additionalCharges =
      'additionalCharges' in body
        ? (parseOptionalNonNegativeNumber(body.additionalCharges) ?? 0)
        : current.additionalCharges;
    const govtFeeApplicable =
      typeof body.govtFeeApplicable === 'boolean'
        ? body.govtFeeApplicable
        : current.govtFeeApplicable;
    const pricingType = VALID_PRICING_TYPES.includes(body.pricingType as PricingType)
      ? (body.pricingType as PricingType)
      : current.pricingType;
    const nextStatus = VALID_PRICING_STATUSES.includes(body.status as PricingApprovalStatus)
      ? (body.status as PricingApprovalStatus)
      : current.status;
    const notes = typeof body.notes === 'string' ? sanitizeString(body.notes, 300) : current.notes;
    const historyNote = sanitizeString(body.historyNote, 200);

    if (isLiveApprovedStatus(nextStatus) && serviceCharge === null && pricingType !== 'custom_quotation') {
      res.status(400).json({
        error: 'Enter a valid Service Charge before approving or publishing a fixed/starting price.',
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const actor = req.adminActor || 'Admin';
    const action =
      nextStatus === 'published'
        ? 'published'
        : nextStatus === 'approved'
          ? 'approved'
          : nextStatus === 'pending_approval'
            ? 'submitted_for_approval'
            : 'edited';

    const historyEntry = {
      id: `hist-${crypto.randomUUID().slice(0, 8)}`,
      timestamp: nowIso,
      actor,
      action,
      previousServiceCharge: current.serviceCharge,
      newServiceCharge: serviceCharge,
      previousGovtFee: current.govtFee,
      newGovtFee: govtFee,
      previousAdditionalCharges: current.additionalCharges,
      newAdditionalCharges: additionalCharges,
      previousStatus: current.status,
      newStatus: nextStatus,
      note: historyNote || undefined,
    } as const;

    const updated: PricingMasterItem = {
      ...current,
      serviceCharge,
      govtFee,
      govtFeeApplicable,
      additionalCharges,
      customerPrice: computeCustomerPrice(serviceCharge, govtFee, additionalCharges),
      pricingType,
      status: nextStatus,
      notes,
      updatedAt: nowIso,
      approvedAt: isLiveApprovedStatus(nextStatus) ? nowIso : current.approvedAt,
      approvedBy: isLiveApprovedStatus(nextStatus) ? actor : current.approvedBy,
      priceHistory: [historyEntry, ...current.priceHistory].slice(0, 30),
    };

    store.pricingItems[idx] = updated;
    saveStore(store);

    let priceAlert = null;
    if (
      nextStatus === 'published' &&
      (current.status !== 'published' || current.customerPrice !== updated.customerPrice)
    ) {
      priceAlert = notificationEngine.createAutoPriceUpdateNotification({
        serviceId: updated.serviceId,
        itemId: updated.id,
        serviceNameEn: updated.itemName.en,
        serviceNameHi: updated.itemName.hi,
        oldPrice: current.status === 'published' ? current.customerPrice : null,
        newPrice: updated.customerPrice,
        actor,
        note: historyNote || undefined,
      });
    }

    res.json({ item: updated, priceAlert });
  });

  app.post('/api/admin/pricing/:itemId/approve', requireAdmin, (req: AuthedRequest, res) => {
    const itemId = sanitizeString(req.params.itemId, 80);
    const idx = store.pricingItems.findIndex((p) => p.id === itemId);
    if (idx === -1) {
      res.status(404).json({ error: 'Selected pricing item not found.' });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const publishImmediately = body.publish === true;
    const current = store.pricingItems[idx];

    if (current.serviceCharge === null && current.pricingType !== 'custom_quotation') {
      res.status(400).json({
        error: 'Cannot approve a price that is not entered yet. Edit and set a Service Charge first.',
      });
      return;
    }

    // Prevent duplicate approvals or accidental downgrade from Published Live
    if (current.status === 'published') {
      res.status(409).json({
        error: `"${current.itemName.en}" is already Published Live. Duplicate approval prevented.`,
      });
      return;
    }
    if (!publishImmediately && current.status === 'approved') {
      res.status(409).json({
        error: `"${current.itemName.en}" is already Approved. Use "Publish Live" to make it live for customers.`,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const actor = req.adminActor || 'Admin';
    const nextStatus: PricingApprovalStatus = publishImmediately ? 'published' : 'approved';

    const updated: PricingMasterItem = {
      ...current,
      customerPrice: computeCustomerPrice(
        current.serviceCharge,
        current.govtFee,
        current.additionalCharges
      ),
      status: nextStatus,
      updatedAt: nowIso,
      approvedAt: nowIso,
      approvedBy: actor,
      priceHistory: [
        {
          id: `hist-${crypto.randomUUID().slice(0, 8)}`,
          timestamp: nowIso,
          actor,
          action: (publishImmediately ? 'published' : 'approved') as 'published' | 'approved',
          previousServiceCharge: current.serviceCharge,
          newServiceCharge: current.serviceCharge,
          previousGovtFee: current.govtFee,
          newGovtFee: current.govtFee,
          previousAdditionalCharges: current.additionalCharges,
          newAdditionalCharges: current.additionalCharges,
          previousStatus: current.status,
          newStatus: nextStatus,
          note:
            sanitizeString(body.note, 200) ||
            (publishImmediately
              ? 'Approved & published live to customers.'
              : 'Approved by admin.'),
        },
        ...current.priceHistory,
      ].slice(0, 30),
    };

    store.pricingItems = store.pricingItems.map((entry, i) => (i === idx ? updated : entry));
    saveStore(store);

    let priceAlert = null;
    if (publishImmediately) {
      priceAlert = notificationEngine.createAutoPriceUpdateNotification({
        serviceId: updated.serviceId,
        itemId: updated.id,
        serviceNameEn: updated.itemName.en,
        serviceNameHi: updated.itemName.hi,
        oldPrice: null,
        newPrice: updated.customerPrice,
        actor,
        note: sanitizeString(body.note, 200) || undefined,
      });
    }

    res.json({ item: updated, priceAlert });
  });

  app.put('/api/admin/delivery-rates', requireAdmin, (req: AuthedRequest, res) => {
    const body = req.body as Record<string, unknown>;
    const homePickupCharge = parseOptionalNonNegativeNumber(body.homePickupCharge);
    const homeDeliveryCharge = parseOptionalNonNegativeNumber(body.homeDeliveryCharge);
    const pickupAndDeliveryCharge = parseOptionalNonNegativeNumber(body.pickupAndDeliveryCharge);
    const nextStatus = VALID_PRICING_STATUSES.includes(body.status as PricingApprovalStatus)
      ? (body.status as PricingApprovalStatus)
      : 'draft';

    if (
      isLiveApprovedStatus(nextStatus) &&
      (homePickupCharge === null || homeDeliveryCharge === null || pickupAndDeliveryCharge === null)
    ) {
      res.status(400).json({
        error: 'Enter all three doorstep charges (Home Pickup, Home Delivery, and Both) before approving.',
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const actor = req.adminActor || 'Admin';

    const updated: DeliveryRatesConfig = {
      homePickupCharge,
      homeDeliveryCharge,
      pickupAndDeliveryCharge,
      status: nextStatus,
      updatedAt: nowIso,
      approvedAt: isLiveApprovedStatus(nextStatus) ? nowIso : store.deliveryRates.approvedAt,
      approvedBy: isLiveApprovedStatus(nextStatus) ? actor : store.deliveryRates.approvedBy,
      history: [
        {
          id: `dhist-${crypto.randomUUID().slice(0, 8)}`,
          timestamp: nowIso,
          actor,
          homePickupCharge,
          homeDeliveryCharge,
          pickupAndDeliveryCharge,
          status: nextStatus,
          note: sanitizeString(body.note, 200) || undefined,
        },
        ...store.deliveryRates.history,
      ].slice(0, 20),
    };

    store.deliveryRates = updated;
    saveStore(store);

    res.json({ deliveryRates: updated });
  });

  app.patch('/api/admin/bookings/:refId', requireAdmin, (req: AuthedRequest, res) => {
    const refId = sanitizeString(req.params.refId, 40).toUpperCase();
    const idx = store.bookings.findIndex((b) => b.refId.toUpperCase() === refId);
    if (idx === -1) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    const current = store.bookings[idx];
    const body = req.body as Record<string, unknown>;
    const actor = req.adminActor || 'Admin';
    const nowIso = new Date().toISOString();

    const nextStatus = VALID_ORDER_STATUSES.includes(body.status as OrderStatus)
      ? (body.status as OrderStatus)
      : current.status;
    const nextPaymentStatus = VALID_PAYMENT_STATUSES.includes(body.paymentStatus as PaymentStatus)
      ? (body.paymentStatus as PaymentStatus)
      : current.paymentStatus;

    // Optional confirmed price adjustments by admin on this order
    const nextServiceCharge =
      'serviceCharge' in body
        ? parseOptionalNonNegativeNumber(body.serviceCharge)
        : current.pricing.serviceCharge;
    const nextGovtFee =
      'govtFee' in body ? parseOptionalNonNegativeNumber(body.govtFee) : current.pricing.govtFee;
    const nextAdditional =
      'additionalCharges' in body
        ? (parseOptionalNonNegativeNumber(body.additionalCharges) ?? 0)
        : current.pricing.additionalCharges;
    const nextPickupDelivery =
      'pickupDeliveryCharge' in body
        ? parseOptionalNonNegativeNumber(body.pickupDeliveryCharge)
        : current.pricing.pickupDeliveryCharge;

    let nextEstimatedTotal: number | null = current.pricing.estimatedTotal;
    if (nextServiceCharge !== null) {
      const base = computeCustomerPrice(nextServiceCharge, nextGovtFee, nextAdditional) ?? 0;
      const deliveryAdd = nextPickupDelivery !== null ? nextPickupDelivery : 0;
      nextEstimatedTotal = base + deliveryAdd;
    }

    const nextAmountPaid =
      'amountPaid' in body
        ? (parseOptionalNonNegativeNumber(body.amountPaid) ?? current.amountPaid)
        : current.amountPaid;

    const statusHistory = [...(current.statusHistory || [])];
    if (nextStatus !== current.status) {
      statusHistory.push({
        status: nextStatus,
        timestamp: nowIso,
        updatedBy: actor,
        note: sanitizeString(body.statusNote, 200) || undefined,
      });
    }

    const updated: BookingRequest = {
      ...current,
      status: nextStatus,
      paymentStatus: nextPaymentStatus,
      amountPaid: nextAmountPaid,
      updatedAt: nowIso,
      pricing: {
        ...current.pricing,
        serviceCharge: nextServiceCharge,
        govtFee: nextGovtFee,
        additionalCharges: nextAdditional,
        pickupDeliveryCharge: nextPickupDelivery,
        priceConfirmedByAdmin:
          nextServiceCharge !== null ? true : current.pricing.priceConfirmedByAdmin,
        deliveryChargeConfirmed:
          current.fulfillmentMode === 'visit_shop' || nextPickupDelivery !== null,
        estimatedTotal: nextEstimatedTotal,
      },
      statusHistory,
    };

    store.bookings[idx] = updated;
    saveStore(store);

    res.json({ booking: updated });
  });

  // --- FRONTEND SERVING (Vite dev middleware in dev; dist static in prod) ---

  const httpServer = http.createServer(app);

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = DIST_DIR;
    app.use(
      express.static(distDir, {
        setHeaders(res, filePath) {
          if (filePath.endsWith('manifest.json')) {
            res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
            res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
          } else if (filePath.endsWith('sw.js')) {
            res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
            res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
            res.setHeader('Service-Worker-Allowed', '/');
          } else if (filePath.endsWith('offline.html')) {
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
          }
        },
      })
    );
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`NEHA ENTERPRISE server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start NEHA ENTERPRISE server:', err);
  process.exit(1);
});
