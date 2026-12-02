# NEHA ENTERPRISE — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Admin-Only Publishing Gate**: Only verified admins (`nehaenterpriselkh@gmail.com` with `email_verified == true` or UID present in `/admins/{uid}`) may create, update, verify, publish, schedule, expire, or delete documents in `notifications`, `notification_sources`, `notification_delivery_logs`, `notification_campaigns`, `notification_categories`, and `admins`.
2. **Unverified Alert Isolation**: Public/customer reads on `notifications` are strictly limited to documents where `resource.data.status == 'published'` AND `resource.data.verificationStatus == 'verified'`. Drafts, pending-verification items, rejected items, and archived records are strictly invisible to non-admins.
3. **PII & Preference Isolation**: `notification_subscriptions` and `customer_notification_preferences` contain customer phone/email/FCM token PII and are readable/writable strictly by the owning authenticated user (`resource.data.userId == request.auth.uid`) or verified Admin.
4. **Immutable Creation Timestamps & Ownership**: `createdAt` and `userId` cannot be altered after creation. All writes validate `request.time` server timestamps on `createdAt`/`updatedAt`.
5. **Bounded Payload & Path ID Hardening**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), every string has explicit `.size()` bounds, and every array (`categories`, `readNotificationIds`) has explicit size caps (`<= 30` / `<= 200`).
6. **Zero Privilege Escalation**: Customers cannot create or edit `/admins/{uid}` or inject ghost fields (`role`, `isAdmin`, `approvedBy`) via `hasOnly()` and `affectedKeys().hasOnly()`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Notification Publish**: Anonymous user attempts `create` on `/notifications/fake-job-1` with `status: 'published'`. Expected: `PERMISSION_DENIED`.
2. **Customer Publishing Unverified Job Alert**: Authenticated non-admin customer attempts `create` on `/notifications/job-2`. Expected: `PERMISSION_DENIED`.
3. **Reading Pending Verification / Draft Alert**: Customer attempts `get` or `list` on `/notifications/pending-1` where `status: 'pending_verification'`. Expected: `PERMISSION_DENIED`.
4. **Spoofed Admin Email (Unverified)**: User with email `nehaenterpriselkh@gmail.com` but `email_verified: false` attempts admin write. Expected: `PERMISSION_DENIED`.
5. **Cross-User Subscription PII Read**: Customer A attempts `get` or `list` on `/notification_subscriptions/sub-b` owned by Customer B. Expected: `PERMISSION_DENIED`.
6. **Identity Spoofing on Preferences Create**: Customer A attempts `create` on `/customer_notification_preferences/pref-b` with `userId: 'customer-b'`. Expected: `PERMISSION_DENIED`.
7. **Shadow / Ghost Field Injection**: Customer A updates own preference with extra key `isAdmin: true`. Expected: `PERMISSION_DENIED`.
8. **Immutable Field Tampering**: Customer A attempts to alter `createdAt` or `userId` on an existing preference document. Expected: `PERMISSION_DENIED`.
9. **Path ID Poisoning**: Attacker attempts write with 200-char or symbol-injected document ID (`../admins/uid`). Expected: `PERMISSION_DENIED`.
10. **Array Overflow (Denial of Wallet)**: Customer A submits 100 items in `categories` (limit 30). Expected: `PERMISSION_DENIED`.
11. **Delivery Log Tampering**: Non-admin attempts `read` or `create` on `/notification_delivery_logs/log-1`. Expected: `PERMISSION_DENIED`.
12. **Self-Assigned Admin Escalation**: Customer A attempts `create` on `/admins/customer-a` with `role: 'super_admin'`. Expected: `PERMISSION_DENIED`.
