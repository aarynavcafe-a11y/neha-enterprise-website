/**
 * Phase 0 Payload-First Security TDD Specification for NEHA ENTERPRISE Firestore Rules.
 * Documents the 12 adversarial payloads ("Dirty Dozen") verified against firestore.rules.
 */

export interface SecurityTestCase {
  id: string;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const DIRTY_DOZEN_SECURITY_CASES: SecurityTestCase[] = [
  {
    id: 'DD-01',
    name: 'Unauthenticated notification creation blocked',
    collectionPath: '/notifications/fake-job-1',
    operation: 'create',
    auth: null,
    payload: { id: 'fake-job-1', title: 'Fake Job', status: 'published' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    name: 'Non-admin customer cannot create or publish notifications',
    collectionPath: '/notifications/customer-job-1',
    operation: 'create',
    auth: { uid: 'cust-1', email: 'customer@example.com', email_verified: true },
    payload: { id: 'customer-job-1', title: 'Unauthorized Alert', status: 'published' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    name: 'Non-admin cannot read pending_verification notifications',
    collectionPath: '/notifications/pending-src-1',
    operation: 'get',
    auth: { uid: 'cust-1', email: 'customer@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    name: 'Unverified admin email spoof rejected',
    collectionPath: '/notifications/spoof-1',
    operation: 'create',
    auth: { uid: 'attacker', email: 'nehaenterpriselkh@gmail.com', email_verified: false },
    payload: { id: 'spoof-1', title: 'Spoofed', status: 'published' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    name: 'Cross-user subscription PII get blocked',
    collectionPath: '/notification_subscriptions/sub-cust-2',
    operation: 'get',
    auth: { uid: 'cust-1', email: 'a@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    name: 'Identity spoofing on customer preferences create blocked',
    collectionPath: '/customer_notification_preferences/cust-2',
    operation: 'create',
    auth: { uid: 'cust-1', email: 'a@example.com', email_verified: true },
    payload: { id: 'cust-2', userId: 'cust-2', optedIn: true, categories: ['govt_job'] },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    name: 'Shadow/ghost field injection rejected via hasOnly',
    collectionPath: '/customer_notification_preferences/cust-1',
    operation: 'update',
    auth: { uid: 'cust-1', email: 'a@example.com', email_verified: true },
    payload: { optedIn: true, isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    name: 'Immutable createdAt tampering rejected on update',
    collectionPath: '/customer_notification_preferences/cust-1',
    operation: 'update',
    auth: { uid: 'cust-1', email: 'a@example.com', email_verified: true },
    payload: { createdAt: '1999-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    name: 'Path ID poisoning rejected via isValidId',
    collectionPath: '/notification_subscriptions/' + 'x'.repeat(200),
    operation: 'create',
    auth: { uid: 'cust-1', email: 'a@example.com', email_verified: true },
    payload: { id: 'x'.repeat(200), userId: 'cust-1', channel: 'web_push' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    name: 'Array overflow on categories rejected',
    collectionPath: '/customer_notification_preferences/cust-1',
    operation: 'update',
    auth: { uid: 'cust-1', email: 'a@example.com', email_verified: true },
    payload: { categories: Array.from({ length: 40 }, (_, i) => `cat-${i}`) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    name: 'Non-admin read/write on delivery logs rejected',
    collectionPath: '/notification_delivery_logs/log-1',
    operation: 'get',
    auth: { uid: 'cust-1', email: 'a@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    name: 'Self-assigned admin escalation rejected',
    collectionPath: '/admins/cust-1',
    operation: 'create',
    auth: { uid: 'cust-1', email: 'a@example.com', email_verified: true },
    payload: { uid: 'cust-1', email: 'a@example.com', role: 'super_admin' },
    expected: 'PERMISSION_DENIED',
  },
];
