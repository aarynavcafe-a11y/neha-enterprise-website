import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { Archive, Bell, Briefcase, CalendarClock, CheckCircle2, Cloud, Edit3, ExternalLink, Eye, EyeOff, FileText, Globe, GraduationCap, History, IndianRupee, Mail, MessageCircle, Plus, RefreshCw, Rss, Send, ShieldCheck, SlidersHorizontal, Star, Trash2, Upload, Users, X } from 'lucide-react';
import type { AdminNotificationDashboardData, JobAlertCategoryId, Language, NotificationCategoryId, NotificationRecord, NotificationSourceType } from '../types.ts';
import {
  BIHAR_DISTRICTS,
  JOB_ALERT_CATEGORIES,
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_STATUS_LABELS,
  VERIFICATION_STATUS_LABELS,
  getJobCategoryLabel,
  getNotificationCategoryLabel,
} from '../data/notificationCatalog';
import {
  UpsertNotificationPayload,
  createAdminNotification,
  createAdminNotificationSource,
  deleteAdminNotification,
  deleteAdminNotificationSource,
  fetchAdminNotificationDashboard,
  fetchAdminNotificationSource,
  runAdminNotificationAction,
  testAdminSmtpEmail,
  toggleAdminNotificationCategory,
  toggleAdminNotificationSource,
  updateAdminNotification,
  uploadAdminNotificationPdf,
} from '../services/notificationApi';
import { isSafeHttpOrInternalPdfUrl } from '../utils/seo';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  isFirebaseAdminUser,
  signInWithGoogleFirebase,
  signOutFirebase,
  subscribeToFirebaseAuth,
} from '../firebase';

type AdminNotifSection =
  | 'dashboard'
  | 'jobs'
  | 'admissions'
  | 'schemes'
  | 'scholarships'
  | 'admit_exam'
  | 'results'
  | 'neha_services'
  | 'rate_updates'
  | 'pending_verification'
  | 'published'
  | 'subscribers'
  | 'delivery_reports'
  | 'history_sources';

interface AdminNotificationCenterProps {
  authToken: string;
  lang: Language;
  onNotify: (type: 'success' | 'error', message: string) => void;
  onPublicNotificationsChanged?: () => void;
}

const SECTION_ITEMS: Array<{ id: AdminNotifSection; labelEn: string; labelHi: string }> = [
  { id: 'dashboard', labelEn: '1. Notification Dashboard', labelHi: '1. नोटिफिकेशन डैशबोर्ड' },
  { id: 'jobs', labelEn: '2. Job & Recruitment Updates', labelHi: '2. नौकरी व भर्ती अपडेट' },
  { id: 'admissions', labelEn: '3. Admission & Education', labelHi: '3. नामांकन व शिक्षा' },
  { id: 'schemes', labelEn: '4. Government Schemes', labelHi: '4. सरकारी योजनाएं' },
  { id: 'scholarships', labelEn: '5. Scholarship Updates', labelHi: '5. छात्रवृत्ति अपडेट' },
  { id: 'admit_exam', labelEn: '6. Admit Card & Exams', labelHi: '6. एडमिट कार्ड व परीक्षा' },
  { id: 'results', labelEn: '7. Result & Merit Lists', labelHi: '7. परिणाम व मेरिट लिस्ट' },
  { id: 'neha_services', labelEn: '8. NEHA Service Updates', labelHi: '8. NEHA सेवा अपडेट' },
  { id: 'rate_updates', labelEn: '9. Service Rate Updates', labelHi: '9. सेवा शुल्क अपडेट' },
  { id: 'pending_verification', labelEn: '10. Pending Verification', labelHi: '10. सत्यापन लंबित' },
  { id: 'published', labelEn: '11. Published Notifications', labelHi: '11. प्रकाशित सूचनाएं' },
  { id: 'subscribers', labelEn: '12. Customer Subscribers', labelHi: '12. ग्राहक सब्सक्राइबर' },
  { id: 'delivery_reports', labelEn: '13. Delivery Reports', labelHi: '13. डिलीवरी रिपोर्ट' },
  { id: 'history_sources', labelEn: '14. History & Auto Sources', labelHi: '14. इतिहास व ऑटो स्रोत' },
];

const EMPTY_FORM: UpsertNotificationPayload = {
  title: '',
  description: '',
  category: 'govt_job',
  jobCategory: 'bpsc',
  department: '',
  district: 'All Bihar',
  eligibility: '',
  qualification: '',
  ageLimit: '',
  vacancyInfo: '',
  applicationStartDate: '',
  lastDate: '',
  examDate: '',
  importantDates: '',
  importantInstructions: '',
  applicationFee: '',
  officialSourceUrl: '',
  officialPdfUrl: '',
  uploadedPdfName: '',
  applicationUrl: '',
  admitCardResultUrl: '',
  attachmentUrl: '',
  isLatest: false,
  isImportant: false,
  verificationStatus: 'verified',
  publishDate: '',
  scheduledFor: '',
  expiryDate: '',
  sourceName: 'Manual Admin Entry',
};

export const AdminNotificationCenter: React.FC<AdminNotificationCenterProps> = ({
  authToken,
  lang,
  onNotify,
  onPublicNotificationsChanged,
}) => {
  const [section, setSection] = useState<AdminNotifSection>('dashboard');
  const [data, setData] = useState<AdminNotificationDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [jobCategoryFilter, setJobCategoryFilter] = useState<'all' | JobAlertCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Firebase Admin Cloud Sync state
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [fbLoading, setFbLoading] = useState(false);

  // Composer / Edit / Preview state
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<UpsertNotificationPayload>(EMPTY_FORM);
  const [savingForm, setSavingForm] = useState(false);
  const [previewItem, setPreviewItem] = useState<NotificationRecord | null>(null);

  // Schedule modal state
  const [schedulingItem, setSchedulingItem] = useState<NotificationRecord | null>(null);
  const [scheduleDatetime, setScheduleDatetime] = useState('');

  // Official Source Form state
  const [sourceName, setSourceName] = useState('');
  const [sourceDept, setSourceDept] = useState('');
  const [sourceType, setSourceType] = useState<NotificationSourceType>('rss_feed');
  const [sourceUrl, setSourceUrl] = useState('');
  const [sourceCat, setSourceCat] = useState<NotificationCategoryId>('govt_job');
  const [sourceJobCat, setSourceJobCat] = useState<JobAlertCategoryId>('bpsc');
  const [fetchingSourceId, setFetchingSourceId] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [categoryBusyId, setCategoryBusyId] = useState<string | null>(null);
  const [smtpTestEmail, setSmtpTestEmail] = useState('');
  const [smtpTesting, setSmtpTesting] = useState<'verify' | 'send' | null>(null);

  useEffect(() => {
    return subscribeToFirebaseAuth(setFbUser);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const next = await fetchAdminNotificationDashboard(authToken);
      setData(next);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, [authToken, onNotify]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openNewComposer = (presetCategory?: NotificationCategoryId) => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      category: presetCategory || 'govt_job',
      publishDate: new Date().toISOString().slice(0, 10),
    });
    setComposerOpen(true);
  };

  const openEditComposer = (item: NotificationRecord) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      description: item.description,
      category: item.category,
      jobCategory: item.jobCategory,
      department: item.department || '',
      district: item.district || 'All Bihar',
      eligibility: item.eligibility || '',
      qualification: item.qualification || '',
      ageLimit: item.ageLimit || '',
      vacancyInfo: item.vacancyInfo || '',
      applicationStartDate: item.applicationStartDate || '',
      lastDate: item.lastDate || '',
      examDate: item.examDate || '',
      importantDates: item.importantDates || '',
      importantInstructions: item.importantInstructions || '',
      applicationFee: item.applicationFee || '',
      officialSourceUrl: item.officialSourceUrl || '',
      officialPdfUrl: item.officialPdfUrl || '',
      uploadedPdfName: item.uploadedPdfName || '',
      applicationUrl: item.applicationUrl || '',
      admitCardResultUrl: item.admitCardResultUrl || '',
      attachmentUrl: item.attachmentUrl || '',
      isLatest: Boolean(item.isLatest),
      isImportant: Boolean(item.isImportant),
      verificationStatus:
        item.verificationStatus === 'verified' ? 'verified' : 'pending_verification',
      publishDate: item.publishDate || '',
      scheduledFor: item.scheduledFor || '',
      expiryDate: item.expiryDate || '',
      sourceName: item.sourceName || 'Manual Admin Entry',
    });
    setComposerOpen(true);
  };

  const handleUploadPdf = async (file: File | null) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      onNotify('error', 'Only official PDF (.pdf) files are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onNotify('error', 'PDF file exceeds the 5 MB upload limit.');
      return;
    }
    setUploadingPdf(true);
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read selected PDF file.'));
        reader.readAsDataURL(file);
      });
      const uploaded = await uploadAdminNotificationPdf(authToken, file.name, dataBase64);
      setForm((prev) => ({
        ...prev,
        officialPdfUrl: uploaded.url,
        uploadedPdfName: uploaded.fileName,
      }));
      onNotify('success', `Uploaded official PDF: ${uploaded.fileName}`);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'PDF upload failed.');
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleComposerSubmit = async (submitAction: 'draft' | 'approve' | 'publish' | 'schedule') => {
    setSavingForm(true);
    try {
      if (editingId) {
        await updateAdminNotification(authToken, editingId, form);
        if (submitAction === 'publish' || submitAction === 'approve' || submitAction === 'schedule') {
          await runAdminNotificationAction(
            authToken,
            editingId,
            submitAction,
            submitAction === 'schedule' ? { scheduledFor: form.scheduledFor } : undefined
          );
        }
        onNotify(
          'success',
          submitAction === 'publish'
            ? 'Notification updated and published live.'
            : 'Notification updated successfully.'
        );
      } else {
        await createAdminNotification(authToken, { ...form, action: submitAction });
        onNotify(
          'success',
          submitAction === 'publish'
            ? 'Notification created and published live to consenting subscribers.'
            : submitAction === 'schedule'
              ? 'Notification scheduled successfully.'
              : 'Notification saved.'
        );
      }
      setComposerOpen(false);
      await loadData();
      onPublicNotificationsChanged?.();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Unable to save notification.');
    } finally {
      setSavingForm(false);
    }
  };

  const handleLifecycleAction = async (
    item: NotificationRecord,
    action: 'verify' | 'approve' | 'publish' | 'unpublish' | 'expire' | 'archive' | 'reject' | 'resend'
  ) => {
    setActionBusyId(`${item.id}-${action}`);
    try {
      await runAdminNotificationAction(authToken, item.id, action);
      const msgs: Record<typeof action, string> = {
        verify: `Verified official source for "${item.title}".`,
        approve: `Approved "${item.title}". Ready to Publish Live or Schedule.`,
        publish: `Published "${item.title}" live and dispatched delivery campaign.`,
        unpublish: `Unpublished "${item.title}" back to Draft.`,
        expire: `Marked "${item.title}" as Expired.`,
        archive: `Archived "${item.title}".`,
        reject: `Rejected unverified item "${item.title}".`,
        resend: `Re-sent "${item.title}" to consenting subscribers and recorded delivery report.`,
      };
      onNotify('success', msgs[action]);
      await loadData();
      onPublicNotificationsChanged?.();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleConfirmSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulingItem || !scheduleDatetime) return;
    setActionBusyId(`${schedulingItem.id}-schedule`);
    try {
      await runAdminNotificationAction(authToken, schedulingItem.id, 'schedule', {
        scheduledFor: new Date(scheduleDatetime).toISOString(),
      });
      onNotify('success', `Scheduled "${schedulingItem.title}" for ${scheduleDatetime}.`);
      setSchedulingItem(null);
      setScheduleDatetime('');
      await loadData();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Scheduling failed.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleDelete = async (item: NotificationRecord) => {
    setActionBusyId(`${item.id}-delete`);
    try {
      await deleteAdminNotification(authToken, item.id);
      onNotify('success', `Deleted notification "${item.title}".`);
      await loadData();
      onPublicNotificationsChanged?.();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleAddSource = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createAdminNotificationSource(authToken, {
        name: sourceName,
        department: sourceDept || undefined,
        sourceType,
        url: sourceUrl,
        category: sourceCat,
        jobCategory: sourceJobCat,
      });
      setSourceName('');
      setSourceDept('');
      setSourceUrl('');
      onNotify('success', 'Official source added to discovery registry.');
      await loadData();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to add source.');
    }
  };

  const handleFetchSource = async (sourceId: string) => {
    setFetchingSourceId(sourceId);
    try {
      const result = await fetchAdminNotificationSource(authToken, sourceId);
      onNotify('success', result.message);
      await loadData();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Source fetch failed.');
    } finally {
      setFetchingSourceId(null);
    }
  };

  const handleDeleteSource = async (sourceId: string, label: string) => {
    setActionBusyId(`src-del-${sourceId}`);
    try {
      await deleteAdminNotificationSource(authToken, sourceId);
      onNotify('success', `Removed source "${label}".`);
      await loadData();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to remove source.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleToggleCategory = async (categoryId: NotificationCategoryId, nextActive: boolean) => {
    setCategoryBusyId(categoryId);
    try {
      await toggleAdminNotificationCategory(authToken, categoryId, nextActive);
      onNotify('success', `Category ${nextActive ? 'enabled' : 'hidden'} successfully.`);
      await loadData();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to update category.');
    } finally {
      setCategoryBusyId(null);
    }
  };

  const handleFirebaseAdminSignIn = async () => {
    setFbLoading(true);
    try {
      if (fbUser) {
        await signOutFirebase();
        onNotify('success', 'Disconnected Firebase Admin cloud sync.');
      } else {
        const user = await signInWithGoogleFirebase();
        if (isFirebaseAdminUser(user)) {
          onNotify('success', `Connected Firebase Firestore Admin sync (${user.email}).`);
        } else {
          onNotify(
            'error',
            `Signed in as ${user.email}, which is not the authorized admin (${BOOTSTRAPPED_ADMIN_EMAIL}).`
          );
        }
      }
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setFbLoading(false);
    }
  };

  const filteredList = useMemo(() => {
    const all = data?.notifications || [];
    const q = searchQuery.trim().toLowerCase();
    return all.filter((item) => {
      if (q) {
        const match =
          item.title.toLowerCase().includes(q) ||
          (item.department || '').toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q);
        if (!match) return false;
      }
      switch (section) {
        case 'jobs':
          if (
            ![
              'govt_job',
              'bihar_govt',
              'central_govt',
              'private_job',
              'exam_recruitment',
              'online_form',
              'competitive_exam',
              'employment_news',
            ].includes(item.category)
          ) {
            return false;
          }
          if (jobCategoryFilter !== 'all' && item.jobCategory !== jobCategoryFilter) {
            return false;
          }
          return true;
        case 'admissions':
          return [
            'university_admission',
            'board_exam',
            'entrance_exam',
            'university_update',
          ].includes(item.category);
        case 'schemes':
          return item.category === 'govt_scheme';
        case 'scholarships':
          return item.category === 'scholarship';
        case 'admit_exam':
          return item.category === 'admit_card' || item.category === 'exam_date' || item.category === 'answer_key';
        case 'results':
          return item.category === 'result_merit';
        case 'neha_services':
          return item.category === 'neha_service' || item.category === 'offer_announcement';
        case 'rate_updates':
          return item.category === 'service_rate_update';
        case 'pending_verification':
          return (
            item.status === 'pending_verification' ||
            item.verificationStatus === 'pending_verification'
          );
        case 'published':
          return item.status === 'published';
        default:
          return true;
      }
    });
  }, [data, section, jobCategoryFilter, searchQuery]);

  const isListSection = [
    'jobs',
    'admissions',
    'schemes',
    'scholarships',
    'admit_exam',
    'results',
    'neha_services',
    'rate_updates',
    'pending_verification',
    'published',
  ].includes(section);

  const stats = data?.stats;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[248px_1fr]">
      {/* Left Navigation Sidebar (14 Sections) */}
      <aside className="space-y-2">
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => openNewComposer()}
            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-3 text-xs font-semibold text-white shadow-sm hover:opacity-95"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{lang === 'hi' ? 'नई सूचना बनाएं' : 'Create Notification'}</span>
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => openNewComposer('bihar_govt')}
              className="inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-lg border border-blue-200 bg-blue-50/80 px-2 text-[11px] font-semibold text-[#0B1E4B] hover:border-[#1D4ED8] dark:border-cyan-500/25 dark:bg-cyan-500/10 dark:text-cyan-200"
            >
              <Briefcase className="h-3 w-3" aria-hidden="true" />
              <span>+ Job Alert</span>
            </button>
            <button
              type="button"
              onClick={() => openNewComposer('board_exam')}
              className="inline-flex h-8 cursor-pointer items-center justify-center gap-1 rounded-lg border border-cyan-200 bg-cyan-50/80 px-2 text-[11px] font-semibold text-[#0B1E4B] hover:border-[#0891B2] dark:border-cyan-500/25 dark:bg-cyan-500/10 dark:text-cyan-200"
            >
              <GraduationCap className="h-3 w-3" aria-hidden="true" />
              <span>+ Education</span>
            </button>
          </div>
        </div>

        {/* Mobile section selector */}
        <div className="lg:hidden">
          <select
            value={section}
            onChange={(e) => setSection(e.target.value as AdminNotifSection)}
            className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-900 dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
          >
            {SECTION_ITEMS.map((item) => (
              <option key={item.id} value={item.id}>
                {lang === 'hi' ? item.labelHi : item.labelEn}
              </option>
            ))}
          </select>
        </div>

        {/* Desktop 14-section sidebar */}
        <nav
          aria-label="Notification Center Sections"
          className="hidden flex-col gap-0.5 rounded-2xl border border-slate-200/90 bg-slate-50/80 p-2 lg:flex dark:border-cyan-500/20 dark:bg-[#060F24]"
        >
          {SECTION_ITEMS.map((item) => {
            const active = section === item.id;
            const badgeCount =
              item.id === 'pending_verification'
                ? stats?.pendingVerificationCount || 0
                : item.id === 'published'
                  ? stats?.publishedCount || 0
                  : item.id === 'subscribers'
                    ? stats?.totalRegisteredSubscribers || 0
                    : null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#0B1E4B] font-semibold text-white dark:bg-cyan-500/20 dark:text-cyan-200'
                    : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-white/5'
                }`}
              >
                <span className="truncate">{lang === 'hi' ? item.labelHi : item.labelEn}</span>
                {badgeCount !== null && badgeCount > 0 && (
                  <span className="font-mono-num shrink-0 text-[11px] font-bold opacity-85">
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="min-w-0 space-y-4">
        {/* Top Utility Strip: Firebase Firestore Cloud Sync + Refresh */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/90 bg-[#F4F8FF] px-4 py-2.5 dark:border-cyan-500/20 dark:bg-[#0B1938]">
          <div className="flex items-center gap-2 text-xs">
            <Cloud className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-300" aria-hidden="true" />
            <span className="font-semibold text-[#050C24] dark:text-white">
              {isFirebaseAdminUser(fbUser)
                ? `Firebase Firestore Sync Active (${fbUser?.email})`
                : 'Server Store Active · Connect Google Admin for Live Firestore Mirror'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleFirebaseAdminSignIn()}
              disabled={fbLoading}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 hover:border-[#1D4ED8] dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-slate-100"
            >
              <span>
                {fbLoading
                  ? '...'
                  : isFirebaseAdminUser(fbUser)
                    ? 'Disconnect Google'
                    : 'Connect Firebase Admin'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:border-cyan-400 dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-slate-200"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{lang === 'hi' ? 'रिफ्रेश' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* SECTION 1: NOTIFICATION DASHBOARD */}
        {section === 'dashboard' && stats && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
              {[
                { label: 'Registered Subscribers', value: stats.totalRegisteredSubscribers },
                { label: 'Push Subscribers', value: stats.pushSubscribers },
                { label: 'Notifications Sent', value: stats.totalNotificationsSent },
                { label: 'Published Live', value: stats.publishedCount },
                { label: 'Pending Verification', value: stats.pendingVerificationCount },
                { label: 'Failed Deliveries', value: stats.failedDeliveriesCount },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-xl border border-slate-200/90 bg-white p-3.5 dark:border-cyan-500/20 dark:bg-[#060F24]"
                >
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {kpi.label}
                  </p>
                  <p className="font-mono-num mt-1 font-display text-2xl font-bold text-[#050C24] dark:text-white">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Free-First Service Status & Optional Setup Overview */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-cyan-500/20 dark:bg-[#060F24]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-[#050C24] dark:text-white">
                    Free-Tier Service Status (Active vs Optional Setup)
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Configured strictly on free services (zero paid APIs or billing). Apply, Preview, Publish &amp; all website features work normally without optional keys.
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  {
                    name: 'In-App Notifications',
                    statusLabel: 'Active (Free)',
                    ready: data.channelConfig.inAppReady,
                    note: 'Website & Android PWA Notification Center live now.',
                    missingKeys: [] as string[],
                  },
                  {
                    name: 'WhatsApp Click-to-Chat',
                    statusLabel: 'Active (Free)',
                    ready: data.channelConfig.whatsappClickToChatReady !== false,
                    note: 'Free wa.me chat active on bookings, alerts & admin sharing.',
                    missingKeys: [] as string[],
                  },
                  {
                    name: 'Email (Gmail SMTP)',
                    statusLabel: data.channelConfig.emailConfigured
                      ? 'Active (Free)'
                      : 'Optional Pending',
                    ready: data.channelConfig.emailConfigured,
                    note: data.channelConfig.emailConfigured
                      ? 'Gmail App Password / SMTP ready. Use Verify or Test Email below.'
                      : 'Add Gmail App Password SMTP secrets to enable free email alerts.',
                    missingKeys: data.channelConfig.setupRequirements?.email.missingKeys || [],
                  },
                  {
                    name: 'Firebase Push',
                    statusLabel: data.channelConfig.fcmVapidConfigured
                      ? 'Active (Free)'
                      : 'Optional Pending',
                    ready: Boolean(data.channelConfig.fcmVapidConfigured),
                    note: data.channelConfig.fcmVapidConfigured
                      ? 'VAPID key configured for background Web & PWA push.'
                      : 'Optional only. Website & all features run normally without VAPID.',
                    missingKeys:
                      data.channelConfig.setupRequirements?.push.missingKeys ||
                      (data.channelConfig.fcmVapidConfigured ? [] : ['VITE_FIREBASE_VAPID_KEY']),
                  },
                  {
                    name: 'WhatsApp Business API',
                    statusLabel: data.channelConfig.whatsappConfigured
                      ? 'Active'
                      : 'Optional (Off)',
                    ready: data.channelConfig.whatsappConfigured,
                    note: data.channelConfig.whatsappConfigured
                      ? 'Cloud API configured on server.'
                      : 'Paid API kept OFF. Free Click-to-Chat works without this.',
                    missingKeys:
                      data.channelConfig.setupRequirements?.whatsapp.missingKeys ||
                      (data.channelConfig.whatsappConfigured
                        ? []
                        : ['WHATSAPP_BUSINESS_TOKEN', 'WHATSAPP_PHONE_NUMBER_ID']),
                  },
                ].map((ch) => (
                  <div
                    key={ch.name}
                    className={`rounded-xl border px-3 py-2.5 ${
                      ch.ready
                        ? 'border-emerald-200/90 bg-emerald-50/40 dark:border-emerald-500/25 dark:bg-emerald-500/[0.06]'
                        : 'border-slate-200/90 bg-slate-50/70 dark:border-cyan-500/15 dark:bg-[#0B1734]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#050C24] dark:text-white">
                        {ch.name}
                      </span>
                      <span
                        className={`shrink-0 text-[10px] font-semibold ${
                          ch.ready
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {ch.statusLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                      {ch.note}
                    </p>
                    {ch.missingKeys.length > 0 && (
                      <p className="font-mono-num mt-1.5 text-[10px] font-semibold text-amber-800 dark:text-amber-200">
                        Optional key: {ch.missingKeys.join(', ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Optional Setup Summary (Never Blocks Website, Apply, Preview, or Publish) */}
              {(!data.channelConfig.emailConfigured ||
                !data.channelConfig.fcmVapidConfigured ||
                !data.channelConfig.whatsappConfigured) && (
                <div className="mt-3 rounded-xl border border-slate-200/90 bg-[#F4F8FF] p-3.5 dark:border-cyan-500/20 dark:bg-[#0B1938]">
                  <p className="text-xs font-bold text-[#050C24] dark:text-white">
                    Optional Pending Setup (No Paid Billing Needed — Website Continues Normally)
                  </p>
                  <ul className="mt-2 space-y-2 text-xs text-slate-700 dark:text-slate-200">
                    {!data.channelConfig.emailConfigured && (
                      <li className="flex flex-col gap-0.5">
                        <span className="font-semibold text-amber-800 dark:text-amber-300">
                          • Free Gmail SMTP Email — Missing:{' '}
                          <code className="font-mono-num">
                            {(
                              data.channelConfig.setupRequirements?.email.missingKeys || [
                                'SMTP_HOST',
                                'SMTP_USER',
                                'SMTP_PASS',
                              ]
                            ).join(', ')}
                          </code>
                        </span>
                        <span className="text-[11px] text-slate-600 dark:text-slate-300">
                          Enable 2-Step Verification in Google Account → App Passwords → add{' '}
                          <code className="font-mono-num">SMTP_HOST=smtp.gmail.com</code>,{' '}
                          <code className="font-mono-num">SMTP_PORT=587</code>,{' '}
                          <code className="font-mono-num">SMTP_USER</code> (Gmail), and{' '}
                          <code className="font-mono-num">SMTP_PASS</code> (16-char App Password) in Settings → Secrets.
                        </span>
                      </li>
                    )}
                    {!data.channelConfig.fcmVapidConfigured && (
                      <li className="flex flex-col gap-0.5">
                        <span className="font-semibold text-slate-800 dark:text-cyan-200">
                          • Firebase Push Notifications (Optional) — Pending:{' '}
                          <code className="font-mono-num">VITE_FIREBASE_VAPID_KEY</code>
                        </span>
                        <span className="text-[11px] text-slate-600 dark:text-slate-300">
                          Not required for In-App alerts, Email, Apply, Preview, or Publish. When needed later, copy your free Web Push certificate public key from Firebase Console → Cloud Messaging.
                        </span>
                      </li>
                    )}
                    {!data.channelConfig.whatsappConfigured && (
                      <li className="flex flex-col gap-0.5">
                        <span className="font-semibold text-slate-800 dark:text-cyan-200">
                          • WhatsApp Business API (Optional · Paid API Off) — Not Enabled
                        </span>
                        <span className="text-[11px] text-slate-600 dark:text-slate-300">
                          Free WhatsApp Click-to-Chat is already active across the website, customer alerts, and Admin sharing. Paid WhatsApp Business API credentials (<code className="font-mono-num">WHATSAPP_BUSINESS_TOKEN</code>, <code className="font-mono-num">WHATSAPP_PHONE_NUMBER_ID</code>) are completely optional.
                        </span>
                      </li>
                    )}
                  </ul>
                </div>
              )}

              {/* Admin Gmail App Password / SMTP Verification & Test Email Bar */}
              {data.channelConfig.emailConfigured && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-emerald-200/90 bg-emerald-50/50 px-3.5 py-2.5 dark:border-emerald-500/25 dark:bg-emerald-500/[0.08]">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                    <Mail className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-300" aria-hidden="true" />
                    <span>Gmail App Password / SMTP Ready — Verify connection or send a test email:</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={smtpTesting !== null}
                      onClick={async () => {
                        setSmtpTesting('verify');
                        try {
                          const res = await testAdminSmtpEmail(authToken, { mode: 'verify' });
                          onNotify('success', res.message);
                        } catch (err) {
                          onNotify(
                            'error',
                            err instanceof Error ? err.message : 'SMTP verification failed.'
                          );
                        } finally {
                          setSmtpTesting(null);
                        }
                      }}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-60 dark:border-emerald-500/35 dark:bg-[#050C24] dark:text-emerald-200"
                    >
                      <span>{smtpTesting === 'verify' ? 'Verifying...' : 'Verify SMTP'}</span>
                    </button>
                    <input
                      type="email"
                      value={smtpTestEmail}
                      onChange={(e) => setSmtpTestEmail(e.target.value)}
                      placeholder="Recipient email (optional)"
                      className="h-8 w-48 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                    />
                    <button
                      type="button"
                      disabled={smtpTesting !== null}
                      onClick={async () => {
                        setSmtpTesting('send');
                        try {
                          const res = await testAdminSmtpEmail(authToken, {
                            mode: 'send',
                            toEmail: smtpTestEmail.trim() || undefined,
                          });
                          onNotify('success', res.message);
                        } catch (err) {
                          onNotify(
                            'error',
                            err instanceof Error ? err.message : 'Failed to send test email.'
                          );
                        } finally {
                          setSmtpTesting(null);
                        }
                      }}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <Send className="h-3 w-3" aria-hidden="true" />
                      <span>{smtpTesting === 'send' ? 'Sending...' : 'Send Test Email'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Category-wise Subscribers & Manage Portal Categories */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-cyan-500/20 dark:bg-[#060F24]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#050C24] dark:text-white">
                  <SlidersHorizontal className="h-4 w-4 text-[#0891B2]" aria-hidden="true" />
                  <span>Manage Portal Categories &amp; Opted-in Subscribers</span>
                </h3>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Toggle visibility for any Bihar Job or Education category
                </span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                {(data.categories || NOTIFICATION_CATEGORIES).map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between gap-2 border-b border-slate-100 py-1.5 text-xs dark:border-cyan-500/10"
                  >
                    <span className="truncate text-slate-700 dark:text-slate-300">
                      {cat.label[lang]}
                    </span>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono-num font-bold text-[#050C24] dark:text-white">
                        {stats.categorySubscribers[cat.id] || 0}
                      </span>
                      <button
                        type="button"
                        disabled={categoryBusyId === cat.id}
                        onClick={() => void handleToggleCategory(cat.id, !cat.active)}
                        className={`h-6 cursor-pointer rounded border px-2 text-[10px] font-semibold disabled:opacity-50 ${
                          cat.active
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200'
                            : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-cyan-500/20 dark:bg-[#050C24]'
                        }`}
                      >
                        {cat.active ? 'Active' : 'Hidden'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SECTIONS 2–11: NOTIFICATION LIST & VERIFICATION WORKFLOW */}
        {isListSection && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === 'hi'
                    ? 'शीर्षक या विभाग खोजें...'
                    : 'Search notification title or department...'
                }
                className="h-10 min-w-[220px] flex-1 rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-900 dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
              />
              <button
                type="button"
                onClick={() =>
                  openNewComposer(
                    section === 'admissions'
                      ? 'university_admission'
                      : section === 'schemes'
                        ? 'govt_scheme'
                        : section === 'scholarships'
                          ? 'scholarship'
                          : section === 'admit_exam'
                            ? 'admit_card'
                            : section === 'results'
                              ? 'result_merit'
                              : section === 'neha_services'
                                ? 'neha_service'
                                : section === 'rate_updates'
                                  ? 'service_rate_update'
                                  : 'govt_job'
                  )
                }
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#0B1E4B] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] dark:bg-cyan-500/20 dark:text-cyan-200"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Update</span>
              </button>
            </div>

            {section === 'jobs' && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setJobCategoryFilter('all')}
                  className={`h-8 cursor-pointer rounded-lg px-2.5 text-[11px] font-semibold ${
                    jobCategoryFilter === 'all'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'border border-slate-200 bg-white text-slate-700 dark:border-cyan-500/20 dark:bg-[#060F24] dark:text-slate-300'
                  }`}
                >
                  All Job Boards
                </button>
                {JOB_ALERT_CATEGORIES.map((jc) => (
                  <button
                    key={jc.id}
                    type="button"
                    onClick={() => setJobCategoryFilter(jc.id)}
                    className={`h-8 cursor-pointer rounded-lg px-2.5 text-[11px] font-semibold ${
                      jobCategoryFilter === jc.id
                        ? 'bg-[#1D4ED8] text-white'
                        : 'border border-slate-200 bg-white text-slate-700 dark:border-cyan-500/20 dark:bg-[#060F24] dark:text-slate-300'
                    }`}
                  >
                    {jc.label.en}
                  </button>
                ))}
              </div>
            )}

            {filteredList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center dark:border-cyan-500/25">
                <Bell className="mx-auto h-7 w-7 text-slate-400" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  No notifications in this view yet.
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Create a verified alert manually, publish a service price update, or fetch from official sources.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200/80 rounded-2xl border border-slate-200/90 bg-white dark:divide-cyan-500/15 dark:border-cyan-500/20 dark:bg-[#060F24]">
                {filteredList.map((item) => {
                  const statusLabel = NOTIFICATION_STATUS_LABELS[item.status]?.[lang] || item.status;
                  const verifLabel =
                    VERIFICATION_STATUS_LABELS[item.verificationStatus]?.[lang] ||
                    item.verificationStatus;

                  return (
                    <div key={item.id} className="space-y-2.5 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-[#1D4ED8] dark:text-cyan-300">
                              {getNotificationCategoryLabel(item.category, lang)}
                            </span>
                            {item.jobCategory && (
                              <>
                                <span>·</span>
                                <span>{getJobCategoryLabel(item.jobCategory, lang)}</span>
                              </>
                            )}
                            <span>·</span>
                            <span
                              className={`font-semibold ${
                                item.status === 'published'
                                  ? 'text-emerald-700 dark:text-emerald-300'
                                  : item.status === 'pending_verification'
                                    ? 'text-amber-700 dark:text-amber-300'
                                    : item.status === 'scheduled'
                                      ? 'text-blue-700 dark:text-cyan-300'
                                      : 'text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {statusLabel}
                            </span>
                            <span>·</span>
                            <span>{verifLabel}</span>
                            {item.sourceName && (
                              <>
                                <span>·</span>
                                <span>Source: {item.sourceName}</span>
                              </>
                            )}
                            {item.isImportant && (
                              <>
                                <span>·</span>
                                <span className="inline-flex items-center gap-0.5 font-bold text-amber-700 dark:text-amber-300">
                                  <Star className="h-3 w-3" aria-hidden="true" />
                                  Important
                                </span>
                              </>
                            )}
                            {item.isLatest && (
                              <>
                                <span>·</span>
                                <span className="font-bold text-[#0891B2] dark:text-cyan-300">
                                  Latest
                                </span>
                              </>
                            )}
                          </div>
                          <h4 className="mt-1 font-display text-sm font-bold text-[#050C24] dark:text-white">
                            {item.title}
                          </h4>
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                            {item.description.slice(0, 200)}
                            {item.description.length > 200 ? '…' : ''}
                          </p>
                          {(item.department || item.district || item.lastDate || item.scheduledFor || typeof item.priceChangeNew === 'number') && (
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                              {item.department && <span>Dept: {item.department}</span>}
                              {item.district && <span>District: {item.district}</span>}
                              {item.lastDate && <span className="font-mono-num">Last Date: {item.lastDate}</span>}
                              {item.scheduledFor && (
                                <span className="font-mono-num text-blue-700 dark:text-cyan-300">
                                  Scheduled: {new Date(item.scheduledFor).toLocaleString()}
                                </span>
                              )}
                              {typeof item.priceChangeNew === 'number' && (
                                <span className="font-mono-num font-semibold text-emerald-700 dark:text-emerald-300">
                                  Price:{' '}
                                  {typeof item.priceChangeOld === 'number'
                                    ? `₹${item.priceChangeOld} → ₹${item.priceChangeNew}`
                                    : `₹${item.priceChangeNew}`}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Admin Action Bar */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditComposer(item)}
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:border-[#1D4ED8] dark:border-cyan-500/20 dark:text-slate-200"
                        >
                          <Edit3 className="h-3 w-3" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewItem(item)}
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:border-[#0891B2] dark:border-cyan-500/20 dark:text-slate-200"
                        >
                          <Eye className="h-3 w-3" aria-hidden="true" />
                          <span>Preview</span>
                        </button>

                        {item.verificationStatus !== 'verified' && (
                          <button
                            type="button"
                            disabled={actionBusyId !== null}
                            onClick={() => void handleLifecycleAction(item, 'verify')}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-200"
                          >
                            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                            <span>Verify Official Source</span>
                          </button>
                        )}

                        {item.status !== 'approved' && item.status !== 'published' && (
                          <button
                            type="button"
                            disabled={actionBusyId !== null}
                            onClick={() => void handleLifecycleAction(item, 'approve')}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-blue-300 bg-blue-50 px-2.5 text-xs font-semibold text-blue-800 hover:bg-blue-100 dark:border-cyan-500/35 dark:bg-cyan-500/15 dark:text-cyan-200"
                          >
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            <span>Approve</span>
                          </button>
                        )}

                        {item.status !== 'published' && item.verificationStatus === 'verified' && (
                          <>
                            <button
                              type="button"
                              disabled={actionBusyId !== null}
                              onClick={() => void handleLifecycleAction(item, 'publish')}
                              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <Send className="h-3 w-3" aria-hidden="true" />
                              <span>Publish / Send Now</span>
                            </button>
                            <button
                              type="button"
                              disabled={actionBusyId !== null}
                              onClick={() => {
                                setSchedulingItem(item);
                                setScheduleDatetime(
                                  new Date(Date.now() + 3600_000).toISOString().slice(0, 16)
                                );
                              }}
                              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:border-blue-400 dark:border-cyan-500/20 dark:text-slate-200"
                            >
                              <CalendarClock className="h-3 w-3" aria-hidden="true" />
                              <span>Schedule</span>
                            </button>
                          </>
                        )}

                        {item.status === 'published' && (
                          <>
                            <a
                              href={`https://wa.me/?text=${encodeURIComponent(
                                `NEHA ENTERPRISE, LAUKAHA — ${item.title}${item.department ? `\nOrg: ${item.department}` : ''}${item.lastDate ? `\nLast Date: ${item.lastDate}` : ''}\n${item.description.slice(0, 220)}${item.officialSourceUrl ? `\nOfficial Link: ${item.officialSourceUrl}` : ''}\nMore details: https://nehaenterpriselkh.in`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-200"
                            >
                              <MessageCircle className="h-3 w-3" aria-hidden="true" />
                              <span>WhatsApp Share (Free)</span>
                            </a>
                            <button
                              type="button"
                              disabled={actionBusyId !== null}
                              onClick={() => void handleLifecycleAction(item, 'resend')}
                              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[#0B1E4B] px-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] dark:bg-cyan-500/20 dark:text-cyan-200"
                            >
                              <Send className="h-3 w-3" aria-hidden="true" />
                              <span>Send Again</span>
                            </button>
                            <button
                              type="button"
                              disabled={actionBusyId !== null}
                              onClick={() => void handleLifecycleAction(item, 'unpublish')}
                              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 hover:border-amber-400 dark:border-cyan-500/20 dark:text-slate-300"
                            >
                              <EyeOff className="h-3 w-3" aria-hidden="true" />
                              <span>Unpublish</span>
                            </button>
                            <button
                              type="button"
                              disabled={actionBusyId !== null}
                              onClick={() => void handleLifecycleAction(item, 'expire')}
                              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 hover:border-amber-400 dark:border-cyan-500/20 dark:text-slate-300"
                            >
                              <span>Expire</span>
                            </button>
                          </>
                        )}

                        {item.status !== 'archived' && (
                          <button
                            type="button"
                            disabled={actionBusyId !== null}
                            onClick={() => void handleLifecycleAction(item, 'archive')}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2 text-xs font-medium text-slate-500 hover:text-slate-900 dark:border-cyan-500/20 dark:text-slate-400"
                          >
                            <Archive className="h-3 w-3" aria-hidden="true" />
                            <span>Archive</span>
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={actionBusyId !== null}
                          onClick={() => void handleDelete(item)}
                          aria-label="Delete notification"
                          className="ml-auto inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* SECTION 12: CUSTOMER SUBSCRIBERS */}
        {section === 'subscribers' && (
          <div className="rounded-2xl border border-slate-200/90 bg-white dark:border-cyan-500/20 dark:bg-[#060F24]">
            <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-3 dark:border-cyan-500/15">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#0891B2]" aria-hidden="true" />
                <h3 className="font-display text-sm font-bold text-[#050C24] dark:text-white">
                  Consenting Customer Subscribers ({data?.preferences.length || 0})
                </h3>
              </div>
            </div>
            {!data || data.preferences.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No customers have opted into notification alerts yet. Customers can opt in from the Header Bell icon.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 dark:border-cyan-500/15 dark:bg-[#050C24] dark:text-slate-300">
                    <tr>
                      <th className="px-4 py-2.5">Customer</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5">Push</th>
                      <th className="px-4 py-2.5">Categories</th>
                      <th className="px-4 py-2.5">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-cyan-500/10">
                    {data.preferences.map((pref) => (
                      <tr key={pref.id}>
                        <td className="px-4 py-2.5">
                          <div className="font-semibold text-[#050C24] dark:text-white">
                            {pref.customerName}
                          </div>
                          <div className="font-mono-num text-[11px] text-slate-500">
                            {pref.customerPhone || pref.email || pref.subscriberKey}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 font-semibold">
                          <span
                            className={
                              pref.optedIn
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : 'text-slate-400'
                            }
                          >
                            {pref.optedIn ? 'Subscribed' : 'Unsubscribed'}
                          </span>
                        </td>
                        <td className="px-4 py-2.5">{pref.pushPermission}</td>
                        <td className="px-4 py-2.5 font-mono-num">
                          {pref.categories.length} selected
                        </td>
                        <td className="px-4 py-2.5 font-mono-num text-[11px] text-slate-500">
                          {new Date(pref.updatedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* SECTION 13: DELIVERY REPORTS */}
        {section === 'delivery_reports' && (
          <div className="rounded-2xl border border-slate-200/90 bg-white dark:border-cyan-500/20 dark:bg-[#060F24]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 px-4 py-3 dark:border-cyan-500/15">
              <h3 className="font-display text-sm font-bold text-[#050C24] dark:text-white">
                Channel Delivery Reports ({data?.deliveryLogs.length || 0})
              </h3>
              {data && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium">
                  <span className="text-emerald-700 dark:text-emerald-300">In-App: Active</span>
                  <span
                    className={
                      data.channelConfig.emailConfigured
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-amber-700 dark:text-amber-300'
                    }
                  >
                    Email (SMTP): {data.channelConfig.emailConfigured ? 'Ready' : 'Pending'}
                  </span>
                  <span
                    className={
                      data.channelConfig.fcmVapidConfigured
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-amber-700 dark:text-amber-300'
                    }
                  >
                    Push: {data.channelConfig.fcmVapidConfigured ? 'Ready' : 'Pending VAPID'}
                  </span>
                  <span
                    className={
                      data.channelConfig.whatsappConfigured
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-amber-700 dark:text-amber-300'
                    }
                  >
                    WhatsApp: {data.channelConfig.whatsappConfigured ? 'Ready' : 'Pending API'}
                  </span>
                </div>
              )}
            </div>
            {!data || data.deliveryLogs.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                Delivery logs will appear here once notifications are published or sent.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-cyan-500/10">
                {data.deliveryLogs.map((log) => (
                  <div key={log.id} className="flex flex-wrap items-start justify-between gap-2 px-4 py-3 text-xs">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        <span className="font-semibold uppercase text-[#1D4ED8] dark:text-cyan-300">
                          {log.channel}
                        </span>
                        <span>·</span>
                        <span
                          className={`font-semibold ${
                            log.status === 'delivered'
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : log.status === 'failed'
                                ? 'text-red-600'
                                : 'text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {log.status}
                        </span>
                        <span>·</span>
                        <span className="font-mono-num">
                          Delivered {log.deliveredCount}/{log.recipientCount} (Failed: {log.failedCount})
                        </span>
                      </div>
                      <p className="mt-0.5 font-semibold text-[#050C24] dark:text-white">
                        {log.notificationTitle || log.notificationId}
                      </p>
                      {log.detail && (
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {log.detail}
                        </p>
                      )}
                    </div>
                    <span className="font-mono-num text-[11px] text-slate-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SECTION 14: NOTIFICATION HISTORY & AUTOMATIC OFFICIAL SOURCE DISCOVERY */}
        {section === 'history_sources' && (
          <div className="space-y-5">
            {/* Official Government Source Discovery Manager */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-cyan-500/20 dark:bg-[#060F24]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#050C24] dark:text-white">
                    <Rss className="h-4 w-4 text-[#0891B2]" aria-hidden="true" />
                    <span>Official Government & University Source Discovery (Phase 4)</span>
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Discovered feed items are automatically deduplicated and saved strictly as{' '}
                    <strong>Pending Verification</strong>. Unverified alerts are never published automatically.
                  </p>
                </div>
              </div>

              <div className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200/80 dark:divide-cyan-500/10 dark:border-cyan-500/15">
                {(data?.sources || []).map((src) => (
                  <div
                    key={src.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[#050C24] dark:text-white">{src.name}</span>
                        <span className="text-[11px] text-slate-400">· {src.sourceType}</span>
                      </div>
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#1D4ED8] hover:underline dark:text-cyan-300"
                      >
                        <Globe className="h-3 w-3" aria-hidden="true" />
                        <span className="truncate">{src.url}</span>
                      </a>
                      {src.lastStatus && (
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {src.lastStatus}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await toggleAdminNotificationSource(authToken, src.id, !src.enabled);
                            await loadData();
                          } catch (err) {
                            onNotify('error', err instanceof Error ? err.message : 'Update failed.');
                          }
                        }}
                        className={`h-8 cursor-pointer rounded-lg border px-2.5 text-[11px] font-semibold ${
                          src.enabled
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200'
                            : 'border-slate-200 text-slate-500 dark:border-cyan-500/20'
                        }`}
                      >
                        {src.enabled ? 'Enabled' : 'Disabled'}
                      </button>
                      <button
                        type="button"
                        disabled={fetchingSourceId !== null || !src.enabled}
                        onClick={() => void handleFetchSource(src.id)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[#0B1E4B] px-2.5 text-[11px] font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50 dark:bg-cyan-500/20 dark:text-cyan-200"
                      >
                        <RefreshCw
                          className={`h-3 w-3 ${fetchingSourceId === src.id ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                        <span>Fetch Check</span>
                      </button>
                      <button
                        type="button"
                        disabled={actionBusyId !== null}
                        onClick={() => void handleDeleteSource(src.id, src.name)}
                        aria-label={`Remove ${src.name}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:hover:bg-red-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Permitted Official Source Form */}
              <form
                onSubmit={handleAddSource}
                className="mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-200/80 pt-4 sm:grid-cols-2 lg:grid-cols-3 dark:border-cyan-500/15"
              >
                <input
                  type="text"
                  required
                  value={sourceName}
                  onChange={(e) => setSourceName(e.target.value)}
                  placeholder="Official Source Name (e.g. RRB Patna RSS)"
                  className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                />
                <input
                  type="url"
                  required
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://... (.gov.in / .nic.in / .ac.in)"
                  className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                />
                <input
                  type="text"
                  value={sourceDept}
                  onChange={(e) => setSourceDept(e.target.value)}
                  placeholder="Department / Organization"
                  className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                />
                <select
                  value={sourceType}
                  onChange={(e) => setSourceType(e.target.value as NotificationSourceType)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                >
                  <option value="rss_feed">Official Government RSS Feed</option>
                  <option value="authorized_api">Authorized API</option>
                  <option value="official_portal">Official Recruitment Portal</option>
                  <option value="university_feed">University Notification Feed</option>
                </select>
                <select
                  value={sourceCat}
                  onChange={(e) => setSourceCat(e.target.value as NotificationCategoryId)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                >
                  {NOTIFICATION_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label.en}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex h-9 cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#1D4ED8] px-3 text-xs font-semibold text-white hover:opacity-95"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Official Source</span>
                </button>
              </form>
            </div>

            {/* Campaign & Broadcast History */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-cyan-500/20 dark:bg-[#060F24]">
              <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#050C24] dark:text-white">
                <History className="h-4 w-4 text-[#0891B2]" aria-hidden="true" />
                <span>Notification Campaign History ({data?.campaigns.length || 0})</span>
              </h3>
              {!data || data.campaigns.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  No notification campaigns have been sent yet.
                </p>
              ) : (
                <div className="mt-3 divide-y divide-slate-100 dark:divide-cyan-500/10">
                  {data.campaigns.map((cmp) => (
                    <div
                      key={cmp.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#050C24] dark:text-white">{cmp.title}</p>
                        <p className="text-[11px] text-slate-500">
                          Mode: {cmp.mode} · Status: {cmp.status} · Targets: {cmp.targetSubscriberCount} · By: {cmp.createdBy}
                        </p>
                      </div>
                      <span className="font-mono-num text-[11px] text-slate-400">
                        {new Date(cmp.sentAt || cmp.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* CREATE / EDIT NOTIFICATION MODAL */}
      {composerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm"
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-cyan-500/25 bg-white shadow-2xl dark:bg-[#08132B]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-cyan-500/15">
              <h3 className="font-display text-sm font-bold text-[#050C24] dark:text-white">
                {editingId
                  ? 'Edit Notification / Job Alert'
                  : 'Create Verified Notification / Government Job Alert'}
              </h3>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300">
                  Notification / Job Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Enter exact verified title (never invent unverified details)"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Notification Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, category: e.target.value as NotificationCategoryId }))
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  >
                    {NOTIFICATION_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Job / Application Sub-Category (Phase 3)
                  </label>
                  <select
                    value={form.jobCategory || ''}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        jobCategory: (e.target.value || undefined) as JobAlertCategoryId | undefined,
                      }))
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  >
                    <option value="">None / General</option>
                    {JOB_ALERT_CATEGORIES.map((jc) => (
                      <option key={jc.id} value={jc.id}>
                        {jc.label.en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Department / Organization
                  </label>
                  <input
                    type="text"
                    value={form.department || ''}
                    onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                    placeholder="e.g. BPSC / SSC / LNMU / NEHA ENTERPRISE"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Vacancy Information (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.vacancyInfo || ''}
                    onChange={(e) => setForm((f) => ({ ...f, vacancyInfo: e.target.value }))}
                    placeholder="Leave blank if not announced"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Qualification
                  </label>
                  <input
                    type="text"
                    value={form.qualification || ''}
                    onChange={(e) => setForm((f) => ({ ...f, qualification: e.target.value }))}
                    placeholder="e.g. 10th / 12th / Graduate (only verified)"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    District / Region (Bihar)
                  </label>
                  <select
                    value={form.district || 'All Bihar'}
                    onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  >
                    {BIHAR_DISTRICTS.map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Age Limit (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.ageLimit || ''}
                    onChange={(e) => setForm((f) => ({ ...f, ageLimit: e.target.value }))}
                    placeholder="e.g. 18–37 Years (leave blank if not announced)"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Eligibility Details
                  </label>
                  <input
                    type="text"
                    value={form.eligibility || ''}
                    onChange={(e) => setForm((f) => ({ ...f, eligibility: e.target.value }))}
                    placeholder="As per official notification"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={form.applicationStartDate || ''}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, applicationStartDate: e.target.value }))
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Last Date
                  </label>
                  <input
                    type="date"
                    value={form.lastDate || ''}
                    onChange={(e) => setForm((f) => ({ ...f, lastDate: e.target.value }))}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Exam Date
                  </label>
                  <input
                    type="text"
                    value={form.examDate || ''}
                    onChange={(e) => setForm((f) => ({ ...f, examDate: e.target.value }))}
                    placeholder="e.g. As per schedule"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={form.expiryDate || ''}
                    onChange={(e) => setForm((f) => ({ ...f, expiryDate: e.target.value }))}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Application Fee
                  </label>
                  <input
                    type="text"
                    value={form.applicationFee || ''}
                    onChange={(e) => setForm((f) => ({ ...f, applicationFee: e.target.value }))}
                    placeholder="Only official fee (leave blank if unknown)"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Important Dates Note
                  </label>
                  <input
                    type="text"
                    value={form.importantDates || ''}
                    onChange={(e) => setForm((f) => ({ ...f, importantDates: e.target.value }))}
                    placeholder="Correction window, admit card release, etc."
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Official Notification URL
                  </label>
                  <input
                    type="url"
                    value={form.officialSourceUrl || ''}
                    onChange={(e) => setForm((f) => ({ ...f, officialSourceUrl: e.target.value }))}
                    placeholder="https://..."
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Official Apply URL
                  </label>
                  <input
                    type="url"
                    value={form.applicationUrl || ''}
                    onChange={(e) => setForm((f) => ({ ...f, applicationUrl: e.target.value }))}
                    placeholder="https://..."
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Official Notification PDF URL or Upload
                  </label>
                  <div className="mt-1 flex items-center gap-1.5">
                    <input
                      type="text"
                      value={form.officialPdfUrl || ''}
                      onChange={(e) => setForm((f) => ({ ...f, officialPdfUrl: e.target.value }))}
                      placeholder="https://.../notice.pdf or upload PDF"
                      className="h-10 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                    />
                    <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 px-2.5 text-[11px] font-semibold text-slate-700 hover:border-[#1D4ED8] dark:border-cyan-500/25 dark:bg-[#0B1938] dark:text-cyan-200">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{uploadingPdf ? 'Uploading...' : 'Upload PDF'}</span>
                      <input
                        type="file"
                        accept="application/pdf,.pdf"
                        disabled={uploadingPdf}
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;
                          void handleUploadPdf(file);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                  {form.uploadedPdfName && (
                    <p className="mt-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                      Attached PDF: {form.uploadedPdfName}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Admit Card / Result Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={form.admitCardResultUrl || ''}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, admitCardResultUrl: e.target.value }))
                    }
                    placeholder="https://..."
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300">
                    Schedule Publish Date/Time (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={form.scheduledFor || ''}
                    onChange={(e) => setForm((f) => ({ ...f, scheduledFor: e.target.value }))}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300">
                  Detailed Description *
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Enter verified summary and eligibility notes..."
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300">
                  Important Instructions / Required Documents (Optional)
                </label>
                <textarea
                  rows={3}
                  value={form.importantInstructions || ''}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, importantInstructions: e.target.value }))
                  }
                  placeholder="Required documents for form filling at NEHA ENTERPRISE or official exam instructions..."
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-cyan-500/20 dark:bg-[#0B1938]">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isLatest)}
                    onChange={(e) => setForm((f) => ({ ...f, isLatest: e.target.checked }))}
                    className="h-4 w-4 accent-[#1D4ED8]"
                  />
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    Mark as Latest Update
                  </span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2.5 dark:border-amber-500/30 dark:bg-amber-950/30">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isImportant)}
                    onChange={(e) => setForm((f) => ({ ...f, isImportant: e.target.checked }))}
                    className="h-4 w-4 accent-amber-600"
                  />
                  <span className="font-semibold text-amber-900 dark:text-amber-200">
                    Mark as Important Notification
                  </span>
                </label>
              </div>

              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2.5 dark:border-emerald-500/30 dark:bg-emerald-950/30">
                <input
                  type="checkbox"
                  checked={form.verificationStatus === 'verified'}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      verificationStatus: e.target.checked ? 'verified' : 'pending_verification',
                    }))
                  }
                  className="h-4 w-4 accent-emerald-600"
                />
                <span className="font-semibold text-emerald-900 dark:text-emerald-200">
                  I have verified this update from an official source / NEHA ENTERPRISE desk.
                </span>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-cyan-500/15">
              <button
                type="button"
                disabled={savingForm}
                onClick={() => void handleComposerSubmit('draft')}
                className="h-9 cursor-pointer rounded-xl border border-slate-300 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-cyan-500/20 dark:text-slate-200"
              >
                Save Draft
              </button>
              <button
                type="button"
                disabled={savingForm}
                onClick={() => void handleComposerSubmit('approve')}
                className="h-9 cursor-pointer rounded-xl border border-blue-300 bg-blue-50 px-3.5 text-xs font-semibold text-blue-800 hover:bg-blue-100 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-200"
              >
                Approve
              </button>
              {form.scheduledFor && (
                <button
                  type="button"
                  disabled={savingForm}
                  onClick={() => void handleComposerSubmit('schedule')}
                  className="h-9 cursor-pointer rounded-xl bg-[#0B1E4B] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  Schedule
                </button>
              )}
              <button
                type="button"
                disabled={savingForm}
                onClick={() => void handleComposerSubmit('publish')}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Publish & Send Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PREVIEW MODAL */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewItem(null);
          }}
        >
          <div className="w-full max-w-lg rounded-2xl border border-cyan-500/25 bg-white p-5 shadow-2xl dark:bg-[#08132B]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold text-[#1D4ED8] dark:text-cyan-300">
                  Customer Alert Preview · {getNotificationCategoryLabel(previewItem.category, lang)}
                </p>
                <h4 className="mt-1 font-display text-base font-bold text-[#050C24] dark:text-white">
                  {previewItem.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {previewItem.description}
            </p>
            <div className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300">
              {previewItem.department && <p>Department: {previewItem.department}</p>}
              {previewItem.district && <p>District: {previewItem.district}</p>}
              {previewItem.qualification && <p>Qualification: {previewItem.qualification}</p>}
              {previewItem.ageLimit && <p>Age Limit: {previewItem.ageLimit}</p>}
              {previewItem.vacancyInfo && <p>Vacancies: {previewItem.vacancyInfo}</p>}
              {previewItem.lastDate && <p>Last Date: {previewItem.lastDate}</p>}
              {previewItem.applicationFee && <p>Fee: {previewItem.applicationFee}</p>}
              {previewItem.importantInstructions && (
                <p className="whitespace-pre-line pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Instructions: {previewItem.importantInstructions}
                </p>
              )}
              {typeof previewItem.priceChangeNew === 'number' && (
                <p className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
                  <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {typeof previewItem.priceChangeOld === 'number'
                      ? `₹${previewItem.priceChangeOld} → ₹${previewItem.priceChangeNew}`
                      : `₹${previewItem.priceChangeNew}`}
                  </span>
                </p>
              )}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {isSafeHttpOrInternalPdfUrl(previewItem.officialSourceUrl) && (
                <a
                  href={previewItem.officialSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-[#1D4ED8]"
                >
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  <span>Official Source</span>
                </a>
              )}
              {isSafeHttpOrInternalPdfUrl(previewItem.officialPdfUrl) && (
                <a
                  href={previewItem.officialPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700"
                >
                  <FileText className="h-3 w-3" aria-hidden="true" />
                  <span>PDF</span>
                </a>
              )}
              {isSafeHttpOrInternalPdfUrl(previewItem.admitCardResultUrl) && (
                <a
                  href={previewItem.admitCardResultUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-cyan-200 px-2.5 text-xs font-semibold text-[#0891B2]"
                >
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  <span>Admit Card / Result</span>
                </a>
              )}
              {isSafeHttpOrInternalPdfUrl(previewItem.applicationUrl) && (
                <a
                  href={previewItem.applicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0B1E4B] px-2.5 text-xs font-semibold text-white"
                >
                  <Briefcase className="h-3 w-3" aria-hidden="true" />
                  <span>Apply URL</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SCHEDULE DIALOG */}
      {schedulingItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm"
        >
          <form
            onSubmit={handleConfirmSchedule}
            className="w-full max-w-md space-y-4 rounded-2xl border border-cyan-500/25 bg-white p-5 shadow-2xl dark:bg-[#08132B]"
          >
            <h4 className="font-display text-sm font-bold text-[#050C24] dark:text-white">
              Schedule Notification
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300">{schedulingItem.title}</p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Publish Date & Time
              </label>
              <input
                type="datetime-local"
                required
                value={scheduleDatetime}
                onChange={(e) => setScheduleDatetime(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSchedulingItem(null)}
                className="h-9 cursor-pointer rounded-lg border border-slate-300 px-3 text-xs font-semibold text-slate-700 dark:border-cyan-500/20 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 cursor-pointer rounded-lg bg-[#1D4ED8] px-4 text-xs font-semibold text-white"
              >
                Confirm Schedule
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
