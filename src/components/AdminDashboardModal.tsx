import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  CreditCard,
  Edit3,
  History,
  Home,
  IndianRupee,
  Lock,
  LogOut,
  PackageCheck,
  Phone,
  Printer,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Truck,
  Users,
  X,
} from 'lucide-react';
import type {
  AdminDashboardSnapshot,
  BookingRequest,
  BusinessCredentials,
  DeliveryRatesConfig,
  Language,
  OrderStatus,
  PaymentStatus,
  PricingApprovalStatus,
  PricingMasterItem,
  PricingType,
  PublicDeliveryRates,
  PublicPricingItem,
  ServiceCategory,
} from '../types.ts';
import { CATEGORY_META } from '../data/services';
import {
  FULFILLMENT_OPTIONS,
  ORDER_STATUS_FLOW,
  PAYMENT_METHODS,
  PAYMENT_STATUS_LABELS,
  PRICING_STATUS_LABELS,
  PRICING_TYPE_LABELS,
  formatINR,
  isPublishedLiveStatus,
  toPublicDeliveryRates,
  toPublicPricingItem,
} from '../data/pricingMaster';
import {
  AdminAuthStatus,
  approvePricingItem,
  bootstrapAdminPasscode,
  fetchAdminAuthStatus,
  fetchAdminDashboard,
  loginAdmin,
  updateBookingAsAdmin,
  updateDeliveryRates,
  updatePricingItem,
} from '../services/apiClient';
import {
  loadStoredDeliveryRates,
  loadStoredPricingMaster,
  saveStoredDeliveryRates,
  saveStoredPricingMaster,
  saveStoredPublicPricing,
} from '../utils/storage';
import { BrandLogo } from './BrandLogo';
import { AdminNotificationCenter } from './AdminNotificationCenter';
import {
  DEFAULT_BUSINESS_CREDENTIALS,
  updateAdminBusinessCredentials,
} from '../services/credentialsApi';

interface AdminDashboardModalProps {
  isOpen: boolean;
  lang: Language;
  businessCredentials?: BusinessCredentials;
  onClose: () => void;
  onPricingChanged: (items?: PublicPricingItem[], deliveryRates?: PublicDeliveryRates) => void;
  onNotificationsChanged?: () => void;
  onCredentialsChanged?: (next: BusinessCredentials) => void;
  onOpenReceipt: (booking: BookingRequest) => void;
}

type AdminTab =
  | 'bookings'
  | 'pricing'
  | 'approvals'
  | 'notifications'
  | 'credentials'
  | 'pickups'
  | 'deliveries'
  | 'payments'
  | 'customers'
  | 'reports';

function getTodayYmd(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getCurrentYm(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  isOpen,
  lang,
  businessCredentials,
  onClose,
  onPricingChanged,
  onNotificationsChanged,
  onCredentialsChanged,
  onOpenReceipt,
}) => {
  // Admin Bearer token is kept strictly in React memory (never localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminActor, setAdminActor] = useState<string>('');
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [setupNameInput, setSetupNameInput] = useState('Chandan Kumar Sinha (Proprietor)');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('approvals');
  const [snapshot, setSnapshot] = useState<AdminDashboardSnapshot | null>(null);
  const snapshotRef = useRef<AdminDashboardSnapshot | null>(null);
  const onPricingChangedRef = useRef(onPricingChanged);
  onPricingChangedRef.current = onPricingChanged;

  const [loadingData, setLoadingData] = useState(false);
  const [notification, setNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const notificationTimerRef = useRef<number | null>(null);
  const [processingItemIds, setProcessingItemIds] = useState<
    Record<string, 'approve' | 'publish'>
  >({});
  const inFlightItemIdsRef = useRef<Set<string>>(new Set());
  const [recentlyUpdatedIds, setRecentlyUpdatedIds] = useState<string[]>([]);

  // Pricing Management filters & inline edit modal state
  const [pricingDeskFilter, setPricingDeskFilter] = useState<ServiceCategory>('all');
  const [pricingStatusFilter, setPricingStatusFilter] = useState<'all' | PricingApprovalStatus>('all');
  const [pricingSearch, setPricingSearch] = useState('');
  const [editingPriceItem, setEditingPriceItem] = useState<PricingMasterItem | null>(null);
  const [historyPriceItem, setHistoryPriceItem] = useState<PricingMasterItem | null>(null);

  // Edit Price Form Fields
  const [editServiceCharge, setEditServiceCharge] = useState('');
  const [editGovtFee, setEditGovtFee] = useState('');
  const [editGovtFeeApplicable, setEditGovtFeeApplicable] = useState(false);
  const [editAdditionalCharges, setEditAdditionalCharges] = useState('0');
  const [editPricingType, setEditPricingType] = useState<PricingType>('fixed');
  const [editStatus, setEditStatus] = useState<PricingApprovalStatus>('draft');
  const [editNotes, setEditNotes] = useState('');
  const [editHistoryNote, setEditHistoryNote] = useState('');

  // Delivery Rates Form Fields
  const [pickupRateInput, setPickupRateInput] = useState('');
  const [deliveryRateInput, setDeliveryRateInput] = useState('');
  const [bothRateInput, setBothRateInput] = useState('');
  const [deliveryRateStatus, setDeliveryRateStatus] =
    useState<PricingApprovalStatus>('not_finalized');

  // Booking Management filters & edit state
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'all' | OrderStatus>('all');
  const [editingBooking, setEditingBooking] = useState<BookingRequest | null>(null);
  const [bkStatus, setBkStatus] = useState<OrderStatus>('booking_received');
  const [bkStatusNote, setBkStatusNote] = useState('');
  const [bkPaymentStatus, setBkPaymentStatus] = useState<PaymentStatus>('pending');
  const [bkAmountPaid, setBkAmountPaid] = useState('0');
  const [bkServiceCharge, setBkServiceCharge] = useState('');
  const [bkGovtFee, setBkGovtFee] = useState('');
  const [bkAdditional, setBkAdditional] = useState('0');
  const [bkDeliveryCharge, setBkDeliveryCharge] = useState('');

  // Sales Report Filters
  const [reportDay, setReportDay] = useState(() => getTodayYmd());
  const [reportMonth, setReportMonth] = useState(() => getCurrentYm());

  // Business Registration & Credentials Editor State
  const effectiveCredentials = businessCredentials ?? DEFAULT_BUSINESS_CREDENTIALS;
  const [credBusinessName, setCredBusinessName] = useState(effectiveCredentials.businessName);
  const [credBusinessLocation, setCredBusinessLocation] = useState(
    effectiveCredentials.businessLocation
  );
  const [credUdyamNumber, setCredUdyamNumber] = useState(
    effectiveCredentials.udyamRegistrationNumber
  );
  const [credCscVleId, setCredCscVleId] = useState(effectiveCredentials.cscVleId);
  const [savingCredentials, setSavingCredentials] = useState(false);

  useEffect(() => {
    const src = businessCredentials ?? DEFAULT_BUSINESS_CREDENTIALS;
    setCredBusinessName(src.businessName);
    setCredBusinessLocation(src.businessLocation);
    setCredUdyamNumber(src.udyamRegistrationNumber);
    setCredCscVleId(src.cscVleId);
  }, [businessCredentials, isOpen]);

  const clearNotification = useCallback(() => {
    if (notificationTimerRef.current !== null) {
      window.clearTimeout(notificationTimerRef.current);
      notificationTimerRef.current = null;
    }
    setNotification(null);
  }, []);

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    if (notificationTimerRef.current !== null) {
      window.clearTimeout(notificationTimerRef.current);
    }
    setNotification({ type, message });
    notificationTimerRef.current = window.setTimeout(
      () => {
        setNotification(null);
        notificationTimerRef.current = null;
      },
      type === 'error' ? 7000 : 4500
    );
  }, []);

  useEffect(() => {
    return () => {
      if (notificationTimerRef.current !== null) {
        window.clearTimeout(notificationTimerRef.current);
      }
    };
  }, []);

  const persistPricingSnapshot = useCallback(
    (pricingItems: PricingMasterItem[], deliveryRates: DeliveryRatesConfig) => {
      saveStoredPricingMaster(pricingItems);
      saveStoredDeliveryRates(deliveryRates);
      const publicItems = pricingItems.map(toPublicPricingItem);
      const publicDelivery = toPublicDeliveryRates(deliveryRates);
      saveStoredPublicPricing(publicItems, publicDelivery);
      return { publicItems, publicDelivery };
    },
    []
  );

  const commitSnapshot = useCallback(
    (nextSnapshot: AdminDashboardSnapshot | null, syncPublic = true) => {
      snapshotRef.current = nextSnapshot;
      setSnapshot(nextSnapshot);
      if (nextSnapshot) {
        const { publicItems, publicDelivery } = persistPricingSnapshot(
          nextSnapshot.pricingItems,
          nextSnapshot.deliveryRates
        );
        if (syncPublic) {
          onPricingChangedRef.current(publicItems, publicDelivery);
        }
      }
    },
    [persistPricingSnapshot]
  );

  const loadDashboard = useCallback(
    async (token: string) => {
      setLoadingData(true);
      try {
        const data = await fetchAdminDashboard(token);
        const storedPricing = loadStoredPricingMaster();
        const storedById = new Map((storedPricing || []).map((item) => [item.id, item]));

        const mergedPricingItems = data.pricingItems.map((serverItem) => {
          const localItem = storedById.get(serverItem.id);
          if (!localItem || !localItem.updatedAt) return serverItem;
          const localTime = Date.parse(localItem.updatedAt);
          const serverTime = Date.parse(serverItem.updatedAt);
          if (Number.isFinite(localTime) && Number.isFinite(serverTime) && localTime > serverTime) {
            return localItem;
          }
          return serverItem;
        });

        const storedDelivery = loadStoredDeliveryRates();
        let mergedDeliveryRates = data.deliveryRates;
        if (storedDelivery && storedDelivery.updatedAt) {
          const localDelTime = Date.parse(storedDelivery.updatedAt);
          const serverDelTime = Date.parse(data.deliveryRates.updatedAt);
          if (
            Number.isFinite(localDelTime) &&
            Number.isFinite(serverDelTime) &&
            localDelTime > serverDelTime
          ) {
            mergedDeliveryRates = storedDelivery;
          }
        }

        const mergedSnapshot: AdminDashboardSnapshot = {
          ...data,
          pricingItems: mergedPricingItems,
          deliveryRates: mergedDeliveryRates,
        };

        commitSnapshot(mergedSnapshot, true);

        setPickupRateInput(
          mergedDeliveryRates.homePickupCharge !== null
            ? String(mergedDeliveryRates.homePickupCharge)
            : ''
        );
        setDeliveryRateInput(
          mergedDeliveryRates.homeDeliveryCharge !== null
            ? String(mergedDeliveryRates.homeDeliveryCharge)
            : ''
        );
        setBothRateInput(
          mergedDeliveryRates.pickupAndDeliveryCharge !== null
            ? String(mergedDeliveryRates.pickupAndDeliveryCharge)
            : ''
        );
        setDeliveryRateStatus(mergedDeliveryRates.status);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to load admin data.';
        showNotification('error', msg);
        if (
          msg.toLowerCase().includes('expired') ||
          msg.toLowerCase().includes('required') ||
          msg.toLowerCase().includes('unauthorized')
        ) {
          setAuthToken(null);
        }
      } finally {
        setLoadingData(false);
      }
    },
    [commitSnapshot, showNotification]
  );

  useEffect(() => {
    if (!isOpen) return;
    setAuthError('');
    clearNotification();
    fetchAdminAuthStatus()
      .then((status) => setAuthStatus(status))
      .catch(() =>
        setAuthError(
          'Admin server endpoint unavailable. Ensure the Express server is running (npm run dev).'
        )
      );
  }, [isOpen, clearNotification]);

  useEffect(() => {
    if (isOpen && authToken) {
      void loadDashboard(authToken);
    }
  }, [isOpen, authToken, loadDashboard]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editingPriceItem) setEditingPriceItem(null);
        else if (historyPriceItem) setHistoryPriceItem(null);
        else if (editingBooking) setEditingBooking(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, editingPriceItem, historyPriceItem, editingBooking, onClose]);

  const pendingApprovals = useMemo(
    () =>
      (snapshot?.pricingItems || []).filter(
        (p) => p.status === 'draft' || p.status === 'pending_approval'
      ),
    [snapshot]
  );

  const approvedCount = useMemo(
    () => (snapshot?.pricingItems || []).filter((p) => p.status === 'approved').length,
    [snapshot]
  );

  const publishedCount = useMemo(
    () => (snapshot?.pricingItems || []).filter((p) => p.status === 'published').length,
    [snapshot]
  );

  const recentlyUpdatedItems = useMemo(() => {
    if (recentlyUpdatedIds.length === 0 || !snapshot) return [];
    const byId = new Map(snapshot.pricingItems.map((p) => [p.id, p]));
    return recentlyUpdatedIds
      .map((id) => byId.get(id))
      .filter((item): item is PricingMasterItem => Boolean(item));
  }, [recentlyUpdatedIds, snapshot]);

  const filteredPricing = useMemo(() => {
    const q = pricingSearch.trim().toLowerCase();
    return (snapshot?.pricingItems || []).filter((item) => {
      if (pricingDeskFilter !== 'all' && item.deskId !== pricingDeskFilter) return false;
      if (pricingStatusFilter !== 'all' && item.status !== pricingStatusFilter) return false;
      if (!q) return true;
      return (
        item.itemName.en.toLowerCase().includes(q) ||
        item.itemName.hi.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [snapshot, pricingDeskFilter, pricingStatusFilter, pricingSearch]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return (snapshot?.bookings || []).filter((b) => {
      if (bookingStatusFilter !== 'all' && b.status !== bookingStatusFilter) return false;
      if (!q) return true;
      return (
        b.refId.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.phone.includes(q) ||
        b.serviceNameEn.toLowerCase().includes(q)
      );
    });
  }, [snapshot, bookingSearch, bookingStatusFilter]);

  const pickupBookings = useMemo(
    () =>
      (snapshot?.bookings || []).filter(
        (b) => b.fulfillmentMode === 'home_pickup' || b.fulfillmentMode === 'home_pickup_delivery'
      ),
    [snapshot]
  );

  const deliveryBookings = useMemo(
    () =>
      (snapshot?.bookings || []).filter(
        (b) => b.fulfillmentMode === 'home_delivery' || b.fulfillmentMode === 'home_pickup_delivery'
      ),
    [snapshot]
  );

  const salesReport = useMemo(() => {
    const all = snapshot?.bookings || [];
    const daily = all.filter((b) => b.createdAt.slice(0, 10) === reportDay);
    const monthly = all.filter((b) => b.createdAt.slice(0, 7) === reportMonth);

    const summarize = (list: BookingRequest[]) => {
      let estimated = 0;
      let paid = 0;
      let pendingBalance = 0;
      let cashPaid = 0;
      let upiPaid = 0;
      for (const b of list) {
        const est = b.pricing.estimatedTotal ?? 0;
        const p = b.amountPaid ?? 0;
        estimated += est;
        paid += p;
        pendingBalance += Math.max(0, est - p);
        if (b.paymentMethod.endsWith('_cash')) cashPaid += p;
        if (b.paymentMethod.endsWith('_upi')) upiPaid += p;
      }
      return { count: list.length, estimated, paid, pendingBalance, cashPaid, upiPaid };
    };

    const byDesk = CATEGORY_META.map((cat) => {
      const deskOrders = monthly.filter((b) => b.deskId === cat.id);
      return {
        desk: cat,
        count: deskOrders.length,
        paid: deskOrders.reduce((sum, b) => sum + (b.amountPaid ?? 0), 0),
        estimated: deskOrders.reduce((sum, b) => sum + (b.pricing.estimatedTotal ?? 0), 0),
      };
    }).filter((row) => row.count > 0);

    return {
      daily: summarize(daily),
      monthly: summarize(monthly),
      byDesk,
    };
  }, [snapshot, reportDay, reportMonth]);

  if (!isOpen) return null;

  const handleBootstrapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passcodeInput.trim().length < 8) {
      setAuthError('Please choose an Admin Passcode with at least 8 characters.');
      return;
    }
    if (passcodeInput !== confirmPasscodeInput) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await bootstrapAdminPasscode(passcodeInput.trim(), setupNameInput.trim());
      setAuthToken(res.token);
      setAdminActor(res.actor);
      setPasscodeInput('');
      setConfirmPasscodeInput('');
      setAuthStatus({ configured: true, source: 'first_run_claimed' });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Admin setup failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!passcodeInput.trim()) {
      setAuthError('Enter your Admin Passcode.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await loginAdmin(passcodeInput.trim());
      setAuthToken(res.token);
      setAdminActor(res.actor);
      setPasscodeInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const openPriceEditor = (item: PricingMasterItem) => {
    setEditingPriceItem(item);
    setEditServiceCharge(item.serviceCharge !== null ? String(item.serviceCharge) : '');
    setEditGovtFee(item.govtFee !== null ? String(item.govtFee) : '');
    setEditGovtFeeApplicable(item.govtFeeApplicable);
    setEditAdditionalCharges(String(item.additionalCharges ?? 0));
    setEditPricingType(item.pricingType);
    setEditStatus(item.status);
    setEditNotes(item.notes || '');
    setEditHistoryNote('');
    clearNotification();
  };

  const handleSavePriceItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !editingPriceItem) return;

    const parsedServiceCharge =
      editServiceCharge.trim() === '' ? null : Number(editServiceCharge);
    const parsedGovtFee = editGovtFee.trim() === '' ? null : Number(editGovtFee);
    const parsedAdditional =
      editAdditionalCharges.trim() === '' ? 0 : Number(editAdditionalCharges);

    if (
      (parsedServiceCharge !== null && (!Number.isFinite(parsedServiceCharge) || parsedServiceCharge < 0)) ||
      (parsedGovtFee !== null && (!Number.isFinite(parsedGovtFee) || parsedGovtFee < 0)) ||
      !Number.isFinite(parsedAdditional) ||
      parsedAdditional < 0
    ) {
      showNotification('error', 'Please enter valid non-negative rupee amounts.');
      return;
    }

    try {
      const { item: updatedItem } = await updatePricingItem(authToken, editingPriceItem.id, {
        serviceCharge: parsedServiceCharge,
        govtFee: parsedGovtFee,
        govtFeeApplicable: editGovtFeeApplicable,
        additionalCharges: parsedAdditional,
        pricingType: editPricingType,
        status: editStatus,
        notes: editNotes,
        historyNote: editHistoryNote,
      });

      const currentSnapshot = snapshotRef.current;
      if (currentSnapshot) {
        commitSnapshot({
          ...currentSnapshot,
          pricingItems: currentSnapshot.pricingItems.map((entry) =>
            entry.id === updatedItem.id ? updatedItem : entry
          ),
        });
      }

      setEditingPriceItem(null);
      if (isPublishedLiveStatus(updatedItem.status)) {
        onNotificationsChanged?.();
      }
      const statusLabel = PRICING_STATUS_LABELS[updatedItem.status]?.en ?? updatedItem.status;
      showNotification(
        'success',
        `Saved "${updatedItem.itemName.en}" (Status: ${statusLabel}).`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save pricing item.';
      showNotification('error', msg);
    }
  };

  const handleQuickApprove = async (item: PricingMasterItem, publish: boolean) => {
    if (!authToken) {
      showNotification('error', 'Admin session required. Please sign in again.');
      return;
    }

    // Read latest authoritative item state from snapshotRef to prevent stale-closure duplicate clicks
    const latestItem =
      snapshotRef.current?.pricingItems.find((entry) => entry.id === item.id) ?? item;

    // Prevent duplicate concurrent or repeated approvals for this exact service
    if (inFlightItemIdsRef.current.has(latestItem.id)) {
      return;
    }
    if (latestItem.status === 'published') {
      showNotification(
        'error',
        `"${latestItem.itemName.en}" is already Published Live. Duplicate approval prevented.`
      );
      return;
    }
    if (!publish && latestItem.status === 'approved') {
      showNotification(
        'error',
        `"${latestItem.itemName.en}" is already Approved. Click "Publish Live" to show it to customers.`
      );
      return;
    }
    if (latestItem.serviceCharge === null && latestItem.pricingType !== 'custom_quotation') {
      showNotification(
        'error',
        `Cannot approve "${latestItem.itemName.en}" because no Service Charge is entered yet.`
      );
      return;
    }

    inFlightItemIdsRef.current.add(latestItem.id);
    setProcessingItemIds((prev) => ({
      ...prev,
      [latestItem.id]: publish ? 'publish' : 'approve',
    }));

    try {
      const { item: updatedItem } = await approvePricingItem(authToken, latestItem.id, publish);

      const currentSnapshot = snapshotRef.current;
      if (currentSnapshot) {
        commitSnapshot({
          ...currentSnapshot,
          pricingItems: currentSnapshot.pricingItems.map((entry) =>
            entry.id === updatedItem.id ? updatedItem : entry
          ),
        });
      }

      setRecentlyUpdatedIds((prev) => [
        updatedItem.id,
        ...prev.filter((id) => id !== updatedItem.id),
      ].slice(0, 12));

      if (publish || isPublishedLiveStatus(updatedItem.status)) {
        onNotificationsChanged?.();
      }

      showNotification(
        'success',
        publish
          ? `Approved & Published Live: ${updatedItem.itemName.en} — Status updated to Published Live and price is now live to customers.`
          : `Approved: ${updatedItem.itemName.en} — Status updated from Draft to Approved. Use "Publish Live" when ready to display publicly.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to approve price.';
      showNotification('error', msg);
      if (
        msg.toLowerCase().includes('expired') ||
        msg.toLowerCase().includes('required') ||
        msg.toLowerCase().includes('unauthorized')
      ) {
        setAuthToken(null);
      }
    } finally {
      inFlightItemIdsRef.current.delete(latestItem.id);
      setProcessingItemIds((prev) => {
        const next = { ...prev };
        delete next[latestItem.id];
        return next;
      });
    }
  };

  const handleSaveDeliveryRates = async (targetStatus: PricingApprovalStatus) => {
    if (!authToken) return;

    const pickupVal = pickupRateInput.trim() === '' ? null : Number(pickupRateInput);
    const deliveryVal = deliveryRateInput.trim() === '' ? null : Number(deliveryRateInput);
    const bothVal = bothRateInput.trim() === '' ? null : Number(bothRateInput);

    if (
      (pickupVal !== null && (!Number.isFinite(pickupVal) || pickupVal < 0)) ||
      (deliveryVal !== null && (!Number.isFinite(deliveryVal) || deliveryVal < 0)) ||
      (bothVal !== null && (!Number.isFinite(bothVal) || bothVal < 0))
    ) {
      showNotification('error', 'Please enter valid non-negative rupee amounts for delivery rates.');
      return;
    }

    try {
      const { deliveryRates: updatedRates } = await updateDeliveryRates(authToken, {
        homePickupCharge: pickupVal,
        homeDeliveryCharge: deliveryVal,
        pickupAndDeliveryCharge: bothVal,
        status: targetStatus,
        note: `Updated doorstep rates to ${targetStatus}`,
      });

      const currentSnapshot = snapshotRef.current;
      if (currentSnapshot) {
        commitSnapshot({
          ...currentSnapshot,
          deliveryRates: updatedRates,
        });
      }
      setDeliveryRateStatus(updatedRates.status);

      showNotification(
        'success',
        isPublishedLiveStatus(targetStatus)
          ? 'Doorstep pickup/delivery rates approved & published live.'
          : 'Doorstep pickup/delivery rates saved as draft.'
      );
    } catch (err) {
      showNotification(
        'error',
        err instanceof Error ? err.message : 'Failed to update delivery rates.'
      );
    }
  };

  const openBookingEditor = (booking: BookingRequest) => {
    setEditingBooking(booking);
    setBkStatus(booking.status);
    setBkStatusNote('');
    setBkPaymentStatus(booking.paymentStatus);
    setBkAmountPaid(String(booking.amountPaid ?? 0));
    setBkServiceCharge(
      booking.pricing.serviceCharge !== null ? String(booking.pricing.serviceCharge) : ''
    );
    setBkGovtFee(booking.pricing.govtFee !== null ? String(booking.pricing.govtFee) : '');
    setBkAdditional(String(booking.pricing.additionalCharges ?? 0));
    setBkDeliveryCharge(
      booking.pricing.pickupDeliveryCharge !== null
        ? String(booking.pricing.pickupDeliveryCharge)
        : ''
    );
    clearNotification();
  };

  const handleSaveBookingUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !editingBooking) return;
    try {
      await updateBookingAsAdmin(authToken, editingBooking.refId, {
        status: bkStatus,
        statusNote: bkStatusNote,
        paymentStatus: bkPaymentStatus,
        amountPaid: bkAmountPaid.trim() === '' ? 0 : Number(bkAmountPaid),
        serviceCharge: bkServiceCharge.trim() === '' ? null : Number(bkServiceCharge),
        govtFee: bkGovtFee.trim() === '' ? null : Number(bkGovtFee),
        additionalCharges: bkAdditional.trim() === '' ? 0 : Number(bkAdditional),
        pickupDeliveryCharge: bkDeliveryCharge.trim() === '' ? null : Number(bkDeliveryCharge),
      });
      setEditingBooking(null);
      await loadDashboard(authToken);
      showNotification('success', `Updated booking ${editingBooking.refId}`);
    } catch (err) {
      showNotification(
        'error',
        err instanceof Error ? err.message : 'Failed to update booking.'
      );
    }
  };

  const handleSaveBusinessCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || savingCredentials) return;

    const payload = {
      businessName: credBusinessName.trim(),
      businessLocation: credBusinessLocation.trim(),
      udyamRegistrationNumber: credUdyamNumber.trim(),
      cscVleId: credCscVleId.trim(),
    };

    if (
      !payload.businessName ||
      !payload.businessLocation ||
      !payload.udyamRegistrationNumber ||
      !payload.cscVleId
    ) {
      showNotification(
        'error',
        lang === 'hi'
          ? 'कृपया सभी चार व्यवसाय पंजीकरण विवरण भरें।'
          : 'Please complete all four business registration fields.'
      );
      return;
    }

    setSavingCredentials(true);
    try {
      const updated = await updateAdminBusinessCredentials(authToken, payload);
      onCredentialsChanged?.(updated);
      showNotification(
        'success',
        lang === 'hi'
          ? 'व्यवसाय पंजीकरण विवरण सफलतापूर्वक अपडेट किया गया।'
          : 'Business Registration & Credentials updated live across About Us and Footer.'
      );
    } catch (err) {
      showNotification(
        'error',
        err instanceof Error ? err.message : 'Failed to save business credentials.'
      );
    } finally {
      setSavingCredentials(false);
    }
  };

  const handleResetDefaultCredentials = () => {
    setCredBusinessName(DEFAULT_BUSINESS_CREDENTIALS.businessName);
    setCredBusinessLocation(DEFAULT_BUSINESS_CREDENTIALS.businessLocation);
    setCredUdyamNumber(DEFAULT_BUSINESS_CREDENTIALS.udyamRegistrationNumber);
    setCredCscVleId(DEFAULT_BUSINESS_CREDENTIALS.cscVleId);
  };

  const tabs: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    {
      id: 'approvals',
      label: lang === 'hi' ? 'लंबित मूल्य स्वीकृति' : 'Pending Approvals',
      icon: ClipboardCheck,
      badge: pendingApprovals.length,
    },
    {
      id: 'pricing',
      label: lang === 'hi' ? 'प्राइसिंग मास्टर' : 'Pricing Master',
      icon: IndianRupee,
      badge: snapshot?.pricingItems.length,
    },
    {
      id: 'notifications',
      label: lang === 'hi' ? 'नोटिफिकेशन सेंटर' : 'Notification Center',
      icon: Bell,
    },
    {
      id: 'credentials',
      label: lang === 'hi' ? 'व्यवसाय पंजीकरण' : 'Business Credentials',
      icon: Building2,
    },
    {
      id: 'bookings',
      label: lang === 'hi' ? 'सभी बुकिंग' : 'All Bookings',
      icon: PackageCheck,
      badge: snapshot?.bookings.length,
    },
    {
      id: 'pickups',
      label: lang === 'hi' ? 'पिकअप अनुरोध' : 'Pickup Requests',
      icon: Home,
      badge: pickupBookings.length,
    },
    {
      id: 'deliveries',
      label: lang === 'hi' ? 'डिलीवरी अनुरोध' : 'Delivery Requests',
      icon: Truck,
      badge: deliveryBookings.length,
    },
    {
      id: 'payments',
      label: lang === 'hi' ? 'भुगतान रिकॉर्ड' : 'Payment Records',
      icon: CreditCard,
    },
    {
      id: 'customers',
      label: lang === 'hi' ? 'ग्राहक डेटाबेस' : 'Customers',
      icon: Users,
      badge: snapshot?.customers.length,
    },
    {
      id: 'reports',
      label: lang === 'hi' ? 'सेल्स रिपोर्ट' : 'Sales Reports',
      icon: BarChart3,
    },
  ];

  const getStatusBadgeClass = (status: PricingApprovalStatus) => {
    if (status === 'published')
      return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300';
    if (status === 'approved')
      return 'bg-cyan-100 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300';
    if (status === 'pending_approval')
      return 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300';
    if (status === 'draft')
      return 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300';
    return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-dashboard-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030816]/85 p-2 backdrop-blur-md sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !editingPriceItem && !editingBooking) onClose();
      }}
    >
      <div className="flex max-h-[95vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-cyan-500/25 bg-white shadow-2xl dark:border-cyan-400/25 dark:bg-[#071127]">
        {/* Top Admin Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#050E26] px-5 py-3.5 text-white dark:border-cyan-500/20">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <div>
              <h2 id="admin-dashboard-title" className="font-display text-base font-bold">
                NEHA ENTERPRISE — Admin Operations &amp; Pricing Console
              </h2>
              <p className="text-[11px] text-cyan-200/80">
                {authToken
                  ? `Signed in: ${adminActor} · Local Server Store (Phase 1 — Cloud DB & Payment Gateway Pending Phase 2)`
                  : 'Authorized Proprietor / Staff Access Only'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {authToken && (
              <>
                <button
                  type="button"
                  onClick={() => void loadDashboard(authToken)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-500/15 px-3 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthToken(null);
                    commitSnapshot(null, false);
                  }}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white hover:bg-white/20"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin Panel"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Auth Gate OR Authenticated Admin Workspace */}
        {!authToken ? (
          <div className="overflow-y-auto p-6 sm:p-10">
            <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-slate-50/80 p-6 dark:border-cyan-500/20 dark:bg-[#0B1734]">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0B1E4B] text-cyan-300">
                  <Lock className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-[#050C24] dark:text-white">
                    {authStatus?.configured === false
                      ? 'First-Run Admin Passcode Setup'
                      : 'Secure Admin Sign-In'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {authStatus?.configured === false
                      ? 'Create your proprietor passcode once to protect pricing approvals & payment updates.'
                      : 'Server-verified authentication required for pricing & booking management.'}
                  </p>
                </div>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
                >
                  {authError}
                </div>
              )}

              {authStatus?.configured === false ? (
                <form onSubmit={handleBootstrapSubmit} className="mt-5 space-y-3.5">
                  <div>
                    <label
                      htmlFor="admin-setup-name"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Proprietor / Admin Name
                    </label>
                    <input
                      id="admin-setup-name"
                      type="text"
                      value={setupNameInput}
                      onChange={(e) => setSetupNameInput(e.target.value)}
                      className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-setup-pass"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Create Admin Passcode (min 8 characters)
                    </label>
                    <input
                      id="admin-setup-pass"
                      type="password"
                      autoComplete="new-password"
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-setup-confirm"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Confirm Passcode
                    </label>
                    <input
                      id="admin-setup-confirm"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPasscodeInput}
                      onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                      className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-5 text-sm font-semibold text-white shadow-sm"
                  >
                    <ShieldCheck className="h-4 w-4 text-cyan-200" />
                    <span>{authLoading ? 'Setting up...' : 'Save Passcode & Open Admin Console'}</span>
                  </button>
                  <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    For production deployment, you can also set{' '}
                    <code className="font-mono-num">ADMIN_PASSCODE</code> in environment secrets to
                    override this setup cleanly.
                  </p>
                </form>
              ) : (
                <form onSubmit={handleLoginSubmit} className="mt-5 space-y-3.5">
                  <div>
                    <label
                      htmlFor="admin-login-pass"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Admin Passcode
                    </label>
                    <input
                      id="admin-login-pass"
                      type="password"
                      autoComplete="current-password"
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      placeholder="Enter admin passcode"
                      className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-5 text-sm font-semibold text-white shadow-sm"
                  >
                    <Lock className="h-4 w-4 text-cyan-200" />
                    <span>{authLoading ? 'Verifying...' : 'Sign In to Admin Dashboard'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Horizontal Responsive Admin Tab Bar */}
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-cyan-500/15 dark:bg-[#050C22]">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                      active
                        ? 'bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-[#0B1938]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                    {tab.badge !== undefined && (
                      <span
                        className={`font-mono-num rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-200/80 text-slate-700 dark:bg-cyan-500/15 dark:text-cyan-200'
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {notification && (
              <div
                role={notification.type === 'error' ? 'alert' : 'status'}
                aria-live="polite"
                className={`flex items-center justify-between gap-3 px-5 py-2.5 text-xs font-semibold text-white ${
                  notification.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'
                }`}
              >
                <div className="flex items-center gap-2">
                  {notification.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  <span>{notification.message}</span>
                </div>
                <button
                  type="button"
                  onClick={clearNotification}
                  aria-label="Dismiss notification"
                  className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-white/85 hover:bg-white/15 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Main Scrollable Admin Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {/* TAB 1: PENDING PRICE APPROVALS */}
              {activeTab === 'approvals' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-950 dark:border-amber-600/30 dark:bg-amber-950/30 dark:text-amber-200">
                    <p className="max-w-3xl leading-relaxed">
                      <strong>Draft Protection Active:</strong> Clicking <strong>Approve</strong>{' '}
                      approves only the selected service internally (status:{' '}
                      <strong>Approved</strong>). Clicking{' '}
                      <strong>Approve &amp; Publish Live</strong> approves and immediately publishes
                      only that service price to customers (status:{' '}
                      <strong>Published Live</strong>).
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span className="font-mono-num rounded-lg bg-amber-200/70 px-2.5 py-1 text-amber-950 dark:bg-amber-500/20 dark:text-amber-200">
                        Pending: {pendingApprovals.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setPricingStatusFilter('approved');
                          setActiveTab('pricing');
                        }}
                        className="font-mono-num cursor-pointer rounded-lg bg-cyan-100 px-2.5 py-1 text-cyan-900 transition-opacity hover:opacity-85 dark:bg-cyan-500/20 dark:text-cyan-200"
                      >
                        Approved: {approvedCount}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPricingStatusFilter('published');
                          setActiveTab('pricing');
                        }}
                        className="font-mono-num cursor-pointer rounded-lg bg-emerald-100 px-2.5 py-1 text-emerald-900 transition-opacity hover:opacity-85 dark:bg-emerald-500/20 dark:text-emerald-200"
                      >
                        Published Live: {publishedCount}
                      </button>
                    </div>
                  </div>

                  {recentlyUpdatedItems.length > 0 && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-500/25 dark:bg-[#081A2E]">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-xs font-bold tracking-wide text-emerald-900 uppercase dark:text-emerald-300">
                          Recently Updated Services (Saved)
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab('pricing')}
                          className="cursor-pointer text-[11px] font-semibold text-[#1D4ED8] hover:underline dark:text-cyan-300"
                        >
                          View all in Pricing Master →
                        </button>
                      </div>
                      <div className="mt-2.5 divide-y divide-emerald-200/70 dark:divide-cyan-500/15">
                        {recentlyUpdatedItems.map((item) => {
                          const isBusy = Boolean(processingItemIds[item.id]);
                          return (
                            <div
                              key={item.id}
                              className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs"
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="font-semibold text-slate-900 dark:text-white">
                                  {item.itemName[lang]}
                                </span>
                                <span className="font-mono-num text-slate-600 dark:text-slate-300">
                                  {item.customerPrice !== null
                                    ? formatINR(item.customerPrice)
                                    : 'Quotation'}
                                </span>
                                <span
                                  className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ${getStatusBadgeClass(item.status)}`}
                                >
                                  {PRICING_STATUS_LABELS[item.status]?.en ?? item.status}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                {item.status === 'approved' && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleQuickApprove(item, true)}
                                    className="cursor-pointer rounded-lg bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-2.5 py-1 text-[11px] font-semibold text-white hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                                  >
                                    {processingItemIds[item.id] === 'publish'
                                      ? 'Publishing...'
                                      : 'Publish Live'}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setHistoryPriceItem(item)}
                                  className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 hover:border-[#1D4ED8] dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-slate-300"
                                >
                                  History
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {pendingApprovals.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-cyan-500/25">
                      No draft or pending price approvals in the queue. Open{' '}
                      <strong>Pricing Master</strong> to edit or set new service rates.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      {pendingApprovals.map((item) => {
                        const desk = CATEGORY_META.find((c) => c.id === item.deskId);
                        const processingAction = processingItemIds[item.id];
                        const isBusy = Boolean(processingAction);
                        return (
                          <div
                            key={item.id}
                            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-cyan-500/20 dark:bg-[#0B1734]"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="font-display text-sm font-bold text-[#050C24] dark:text-white">
                                    {item.itemName[lang]}
                                  </p>
                                  <p className="text-[11px] text-slate-500 dark:text-cyan-200/75">
                                    {desk?.name[lang]} ·{' '}
                                    {PRICING_TYPE_LABELS[item.pricingType]?.en ?? item.pricingType}
                                  </p>
                                </div>
                                <span
                                  className={`shrink-0 rounded-lg px-2 py-0.5 text-[10px] font-bold ${getStatusBadgeClass(item.status)}`}
                                >
                                  {PRICING_STATUS_LABELS[item.status]?.en ?? item.status}
                                </span>
                              </div>

                              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-[#050C24]">
                                <div>
                                  <span className="block text-[10px] text-slate-500">
                                    Service Charge
                                  </span>
                                  <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                                    {item.serviceCharge !== null
                                      ? formatINR(item.serviceCharge)
                                      : 'Not set'}
                                  </span>
                                </div>
                                <div>
                                  <span className="block text-[10px] text-slate-500">Govt Fee</span>
                                  <span className="font-mono-num font-semibold text-slate-800 dark:text-slate-200">
                                    {item.govtFee !== null
                                      ? formatINR(item.govtFee)
                                      : item.govtFeeApplicable
                                        ? '+ Actual'
                                        : '—'}
                                  </span>
                                </div>
                                <div>
                                  <span className="block text-[10px] text-slate-500">
                                    Customer Price
                                  </span>
                                  <span className="font-mono-num font-bold text-[#1D4ED8] dark:text-cyan-300">
                                    {item.customerPrice !== null
                                      ? formatINR(item.customerPrice)
                                      : 'Quotation'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => openPriceEditor(item)}
                                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50 dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-slate-200"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleQuickApprove(item, false)}
                                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-cyan-400/50 bg-cyan-50 px-3 text-xs font-semibold text-[#0B3B6B] hover:bg-cyan-100 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-cyan-500/15 dark:text-cyan-200"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>
                                  {processingAction === 'approve' ? 'Approving...' : 'Approve'}
                                </span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleQuickApprove(item, true)}
                                className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-3 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 text-cyan-200" />
                                <span>
                                  {processingAction === 'publish'
                                    ? 'Publishing...'
                                    : 'Approve & Publish Live'}
                                </span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: CENTRAL PRICING MASTER + DOORSTEP RATE CONFIG */}
              {activeTab === 'pricing' && (
                <div className="space-y-6">
                  {/* Doorstep Pickup & Delivery Rate Configurator */}
                  <div className="rounded-2xl border border-cyan-200 bg-cyan-50/50 p-4 dark:border-cyan-500/25 dark:bg-[#0B1734]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display text-sm font-bold text-[#050C24] dark:text-white">
                          Doorstep Pickup &amp; Delivery Rate Configuration
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          Until approved &amp; published, customers see: &ldquo;Charge will be
                          confirmed by our team before booking confirmation.&rdquo;
                        </p>
                      </div>
                      <span
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${getStatusBadgeClass(deliveryRateStatus)}`}
                      >
                        {PRICING_STATUS_LABELS[deliveryRateStatus].en}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                          Home Pickup Charge (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={pickupRateInput}
                          onChange={(e) => setPickupRateInput(e.target.value)}
                          placeholder="Not set"
                          className="font-mono-num mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                          Home Delivery Charge (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={deliveryRateInput}
                          onChange={(e) => setDeliveryRateInput(e.target.value)}
                          placeholder="Not set"
                          className="font-mono-num mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                          Pickup + Delivery Both (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={bothRateInput}
                          onChange={(e) => setBothRateInput(e.target.value)}
                          placeholder="Not set"
                          className="font-mono-num mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void handleSaveDeliveryRates('draft')}
                        className="inline-flex h-9 cursor-pointer items-center rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-slate-200"
                      >
                        Save as Draft
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSaveDeliveryRates('published')}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-4 text-xs font-semibold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-cyan-200" />
                        <span>Approve &amp; Publish Delivery Rates</span>
                      </button>
                    </div>
                  </div>

                  {/* Filter Bar */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative min-w-[200px] flex-1">
                      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="search"
                        value={pricingSearch}
                        onChange={(e) => setPricingSearch(e.target.value)}
                        placeholder="Search service name..."
                        className="h-10 w-full rounded-xl border border-slate-300 bg-white pr-3 pl-9 text-xs dark:border-cyan-500/25 dark:bg-[#0B1734] dark:text-white"
                      />
                    </div>
                    <select
                      value={pricingDeskFilter}
                      onChange={(e) => setPricingDeskFilter(e.target.value as ServiceCategory)}
                      className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/25 dark:bg-[#0B1734] dark:text-white"
                    >
                      <option value="all">All 9 Desks</option>
                      {CATEGORY_META.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name.en}
                        </option>
                      ))}
                    </select>
                    <select
                      value={pricingStatusFilter}
                      onChange={(e) =>
                        setPricingStatusFilter(e.target.value as 'all' | PricingApprovalStatus)
                      }
                      className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/25 dark:bg-[#0B1734] dark:text-white"
                    >
                      <option value="all">All Statuses</option>
                      <option value="draft">Draft</option>
                      <option value="pending_approval">Pending Approval</option>
                      <option value="not_finalized">Price Not Finalized</option>
                      <option value="approved">Approved</option>
                      <option value="published">Published Live</option>
                    </select>
                  </div>

                  {/* Central Pricing Table */}
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-cyan-500/20">
                    <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-600 dark:border-cyan-500/15 dark:bg-[#050C24] dark:text-slate-300">
                          <th className="px-3.5 py-2.5">Service &amp; Desk</th>
                          <th className="px-3 py-2.5">Service Charge</th>
                          <th className="px-3 py-2.5">Govt Fee</th>
                          <th className="px-3 py-2.5">Addl.</th>
                          <th className="px-3 py-2.5">Customer Price</th>
                          <th className="px-3 py-2.5">Type</th>
                          <th className="px-3 py-2.5">Status</th>
                          <th className="px-3 py-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white dark:divide-cyan-500/10 dark:bg-[#0B1734]">
                        {filteredPricing.map((item) => {
                          const desk = CATEGORY_META.find((c) => c.id === item.deskId);
                          const processingAction = processingItemIds[item.id];
                          const isBusy = Boolean(processingAction);
                          const canApprovePrice =
                            item.serviceCharge !== null || item.pricingType === 'custom_quotation';
                          const isPendingLike =
                            item.status === 'draft' || item.status === 'pending_approval';
                          return (
                            <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-[#0E1E42]">
                              <td className="px-3.5 py-2.5">
                                <p className="font-semibold text-slate-900 dark:text-white">
                                  {item.itemName[lang]}
                                </p>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                  {desk?.name.en}
                                  {item.unitLabel ? ` · ${item.unitLabel.en}` : ''}
                                </p>
                              </td>
                              <td className="font-mono-num px-3 py-2.5 font-semibold text-slate-900 dark:text-white">
                                {item.serviceCharge !== null ? formatINR(item.serviceCharge) : '—'}
                              </td>
                              <td className="font-mono-num px-3 py-2.5 text-slate-700 dark:text-slate-300">
                                {item.govtFee !== null
                                  ? formatINR(item.govtFee)
                                  : item.govtFeeApplicable
                                    ? '+ Actual'
                                    : '—'}
                              </td>
                              <td className="font-mono-num px-3 py-2.5 text-slate-700 dark:text-slate-300">
                                {item.additionalCharges > 0 ? formatINR(item.additionalCharges) : '₹0'}
                              </td>
                              <td className="font-mono-num px-3 py-2.5 font-bold text-[#1D4ED8] dark:text-cyan-300">
                                {item.customerPrice !== null
                                  ? formatINR(item.customerPrice)
                                  : 'Not Finalized'}
                              </td>
                              <td className="px-3 py-2.5 text-[11px] text-slate-600 dark:text-slate-300">
                                {PRICING_TYPE_LABELS[item.pricingType]?.en ?? item.pricingType}
                              </td>
                              <td className="px-3 py-2.5">
                                <span
                                  className={`inline-block rounded-lg px-2 py-0.5 text-[10px] font-bold ${getStatusBadgeClass(item.status)}`}
                                >
                                  {PRICING_STATUS_LABELS[item.status]?.en ?? item.status}
                                </span>
                              </td>
                              <td className="px-3 py-2.5 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => openPriceEditor(item)}
                                    className="cursor-pointer rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50 dark:border-cyan-500/25 dark:text-slate-200"
                                  >
                                    Edit
                                  </button>
                                  {isPendingLike && canApprovePrice && (
                                    <>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => void handleQuickApprove(item, false)}
                                        className="cursor-pointer rounded-lg border border-cyan-400/50 bg-cyan-50 px-2 py-1 text-[11px] font-semibold text-[#0B3B6B] hover:bg-cyan-100 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-cyan-500/15 dark:text-cyan-200"
                                      >
                                        {processingAction === 'approve' ? 'Approving...' : 'Approve'}
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => void handleQuickApprove(item, true)}
                                        className="cursor-pointer rounded-lg bg-[#0891B2] px-2 py-1 text-[11px] font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                      >
                                        {processingAction === 'publish'
                                          ? 'Publishing...'
                                          : 'Approve & Publish Live'}
                                      </button>
                                    </>
                                  )}
                                  {item.status === 'approved' && canApprovePrice && (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => void handleQuickApprove(item, true)}
                                      className="cursor-pointer rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                      {processingAction === 'publish'
                                        ? 'Publishing...'
                                        : 'Publish Live'}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setHistoryPriceItem(item)}
                                    title="Price History"
                                    className="cursor-pointer rounded-lg border border-slate-200 p-1 text-slate-500 hover:text-[#1D4ED8] dark:border-cyan-500/25 dark:text-slate-300"
                                  >
                                    <History className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 3: ALL BOOKINGS */}
              {activeTab === 'bookings' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative min-w-[200px] flex-1">
                      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="search"
                        value={bookingSearch}
                        onChange={(e) => setBookingSearch(e.target.value)}
                        placeholder="Search Booking ID, customer name, or mobile..."
                        className="h-10 w-full rounded-xl border border-slate-300 bg-white pr-3 pl-9 text-xs dark:border-cyan-500/25 dark:bg-[#0B1734] dark:text-white"
                      />
                    </div>
                    <select
                      value={bookingStatusFilter}
                      onChange={(e) =>
                        setBookingStatusFilter(e.target.value as 'all' | OrderStatus)
                      }
                      className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/25 dark:bg-[#0B1734] dark:text-white"
                    >
                      <option value="all">All 8 Stages</option>
                      {ORDER_STATUS_FLOW.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.label.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  {filteredBookings.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-cyan-500/25">
                      No customer bookings found yet. New customer bookings will appear here
                      immediately.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredBookings.map((b) => {
                        const stageMeta =
                          ORDER_STATUS_FLOW.find((s) => s.id === b.status) || ORDER_STATUS_FLOW[0];
                        const fulfillMeta =
                          FULFILLMENT_OPTIONS.find((f) => f.id === b.fulfillmentMode) ||
                          FULFILLMENT_OPTIONS[0];
                        const payMeta =
                          PAYMENT_METHODS.find((p) => p.id === b.paymentMethod) ||
                          PAYMENT_METHODS[0];
                        return (
                          <div
                            key={b.refId}
                            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-cyan-500/20 dark:bg-[#0B1734]"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono-num text-sm font-bold text-[#1D4ED8] dark:text-cyan-300">
                                    {b.refId}
                                  </span>
                                  <span className="rounded-lg bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-[#0B1E4B] dark:bg-cyan-500/20 dark:text-cyan-200">
                                    {stageMeta.label.en}
                                  </span>
                                  <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                    {PAYMENT_STATUS_LABELS[b.paymentStatus].en}
                                  </span>
                                </div>
                                <p className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-white">
                                  {b.pricingItemLabelEn || b.serviceNameEn}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                                  {b.customerName} ·{' '}
                                  <span className="font-mono-num">{b.phone}</span> ·{' '}
                                  {fulfillMeta.label.en} · {payMeta.label.en}
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                  {b.address || b.location}
                                  {b.pinCode ? ` (PIN: ${b.pinCode})` : ''}
                                  {b.landmark ? ` · Landmark: ${b.landmark}` : ''}
                                  {b.preferredDate ? ` · Slot: ${b.preferredDate} ${b.preferredTime || ''}` : ''}
                                </p>
                              </div>

                              <div className="flex flex-col items-end gap-2">
                                <div className="text-right text-xs">
                                  <p className="font-mono-num font-bold text-slate-900 dark:text-white">
                                    Total:{' '}
                                    {b.pricing.estimatedTotal !== null
                                      ? formatINR(b.pricing.estimatedTotal)
                                      : 'Unconfirmed'}
                                  </p>
                                  <p className="font-mono-num text-[11px] text-emerald-700 dark:text-emerald-300">
                                    Paid: {formatINR(b.amountPaid)}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => openBookingEditor(b)}
                                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[#0B1E4B] px-3 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                    <span>Manage Order</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onOpenReceipt(b)}
                                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:border-[#1D4ED8] dark:border-cyan-500/25 dark:text-slate-200"
                                  >
                                    <Printer className="h-3.5 w-3.5" />
                                    <span>Receipt</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4 & TAB 5: PICKUP REQUESTS & DELIVERY REQUESTS */}
              {(activeTab === 'pickups' || activeTab === 'deliveries') && (
                <div className="space-y-3">
                  {(activeTab === 'pickups' ? pickupBookings : deliveryBookings).length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-cyan-500/25">
                      No {activeTab === 'pickups' ? 'Home Pickup' : 'Home Delivery'} requests yet.
                    </div>
                  ) : (
                    (activeTab === 'pickups' ? pickupBookings : deliveryBookings).map((b) => (
                      <div
                        key={b.refId}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-cyan-500/20 dark:bg-[#0B1734]"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-num text-sm font-bold text-[#1D4ED8] dark:text-cyan-300">
                              {b.refId}
                            </span>
                            <span className="rounded-lg bg-cyan-100 px-2 py-0.5 text-[10px] font-bold text-[#0B3B6B] dark:bg-cyan-500/20 dark:text-cyan-200">
                              {FULFILLMENT_OPTIONS.find((f) => f.id === b.fulfillmentMode)?.label.en}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                            {b.customerName} — {b.pricingItemLabelEn || b.serviceNameEn}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                            {b.address || b.location} · PIN: {b.pinCode || '—'} · Landmark:{' '}
                            {b.landmark || '—'}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                            <Clock className="h-3 w-3" />
                            <span>
                              Preferred: {b.preferredDate || '—'} · {b.preferredTime || '—'}
                            </span>
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={`tel:${b.phone}`}
                            className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 dark:border-cyan-500/25 dark:text-slate-200"
                          >
                            <Phone className="h-3.5 w-3.5 text-[#0891B2]" />
                            <span className="font-mono-num">{b.phone}</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => openBookingEditor(b)}
                            className="inline-flex h-9 cursor-pointer items-center rounded-xl bg-[#0B1E4B] px-3.5 text-xs font-semibold text-white"
                          >
                            Update Status
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 6: PAYMENT RECORDS */}
              {activeTab === 'payments' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-slate-700 dark:border-cyan-500/20 dark:bg-cyan-950/25 dark:text-cyan-100">
                    <strong>Offline Verification Mode (Phase 1):</strong> Supports Pay at Shop
                    (Cash/UPI) and Pay at Doorstep (Cash/UPI). Online payment gateway (Razorpay /
                    UPI Checkout) is intentionally deferred to a future phase — no card details are
                    stored.
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-cyan-500/20">
                    <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-600 dark:border-cyan-500/15 dark:bg-[#050C24] dark:text-slate-300">
                          <th className="px-3.5 py-2.5">Booking ID</th>
                          <th className="px-3 py-2.5">Customer &amp; Service</th>
                          <th className="px-3 py-2.5">Method</th>
                          <th className="px-3 py-2.5">Total</th>
                          <th className="px-3 py-2.5">Paid</th>
                          <th className="px-3 py-2.5">Balance</th>
                          <th className="px-3 py-2.5">Payment Status</th>
                          <th className="px-3 py-2.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white dark:divide-cyan-500/10 dark:bg-[#0B1734]">
                        {(snapshot?.bookings || []).map((b) => {
                          const total = b.pricing.estimatedTotal;
                          const bal = total !== null ? Math.max(0, total - b.amountPaid) : null;
                          return (
                            <tr key={b.refId}>
                              <td className="font-mono-num px-3.5 py-2.5 font-bold text-[#1D4ED8] dark:text-cyan-300">
                                {b.refId}
                              </td>
                              <td className="px-3 py-2.5">
                                <p className="font-semibold text-slate-900 dark:text-white">
                                  {b.customerName}
                                </p>
                                <p className="text-[10px] text-slate-500">{b.serviceNameEn}</p>
                              </td>
                              <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">
                                {PAYMENT_METHODS.find((m) => m.id === b.paymentMethod)?.label.en}
                              </td>
                              <td className="font-mono-num px-3 py-2.5 font-semibold">
                                {total !== null ? formatINR(total) : 'TBD'}
                              </td>
                              <td className="font-mono-num px-3 py-2.5 font-semibold text-emerald-700 dark:text-emerald-300">
                                {formatINR(b.amountPaid)}
                              </td>
                              <td className="font-mono-num px-3 py-2.5 font-semibold">
                                {bal !== null ? formatINR(bal) : 'TBD'}
                              </td>
                              <td className="px-3 py-2.5 font-semibold">
                                {PAYMENT_STATUS_LABELS[b.paymentStatus].en}
                              </td>
                              <td className="px-3 py-2.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => openBookingEditor(b)}
                                  className="cursor-pointer rounded-lg bg-[#0891B2] px-2.5 py-1 text-[11px] font-semibold text-white"
                                >
                                  Verify / Update
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                        {(snapshot?.bookings || []).length === 0 && (
                          <tr>
                            <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                              No payment records yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 7: CUSTOMER DATABASE */}
              {activeTab === 'customers' && (
                <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-cyan-500/20">
                  <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-600 dark:border-cyan-500/15 dark:bg-[#050C24] dark:text-slate-300">
                        <th className="px-4 py-2.5">Customer Name</th>
                        <th className="px-3 py-2.5">Mobile</th>
                        <th className="px-3 py-2.5">Address / PIN</th>
                        <th className="px-3 py-2.5">Bookings</th>
                        <th className="px-3 py-2.5">Total Paid</th>
                        <th className="px-3 py-2.5">Last Activity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white dark:divide-cyan-500/10 dark:bg-[#0B1734]">
                      {(snapshot?.customers || []).map((c) => (
                        <tr key={c.phone}>
                          <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white">
                            {c.name}
                          </td>
                          <td className="font-mono-num px-3 py-2.5 text-slate-700 dark:text-slate-200">
                            {c.phone}
                          </td>
                          <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">
                            {c.address || c.location}
                            {c.pinCode ? ` (${c.pinCode})` : ''}
                          </td>
                          <td className="font-mono-num px-3 py-2.5 font-bold">{c.totalBookings}</td>
                          <td className="font-mono-num px-3 py-2.5 font-bold text-emerald-700 dark:text-emerald-300">
                            {formatINR(c.totalPaid)}
                          </td>
                          <td className="font-mono-num px-3 py-2.5 text-[11px] text-slate-500">
                            {new Date(c.lastBookingAt).toLocaleDateString('en-IN')}
                          </td>
                        </tr>
                      ))}
                      {(snapshot?.customers || []).length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                            No customers recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* TAB 8: DAILY & MONTHLY SALES REPORTS */}
              {activeTab === 'reports' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {/* Daily Report */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-cyan-500/20 dark:bg-[#0B1734]">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-[#050C24] dark:text-white">
                          Daily Sales Report
                        </h3>
                        <input
                          type="date"
                          value={reportDay}
                          onChange={(e) => setReportDay(e.target.value)}
                          className="font-mono-num h-9 rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-xs dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                        />
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                        <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#050C24]">
                          <p className="text-slate-500">Bookings</p>
                          <p className="font-mono-num mt-1 text-xl font-bold text-[#050C24] dark:text-white">
                            {salesReport.daily.count}
                          </p>
                        </div>
                        <div className="rounded-xl bg-emerald-50/70 p-3 dark:bg-emerald-950/30">
                          <p className="text-emerald-700 dark:text-emerald-300">Collected Paid</p>
                          <p className="font-mono-num mt-1 text-xl font-bold text-emerald-800 dark:text-emerald-200">
                            {formatINR(salesReport.daily.paid)}
                          </p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#050C24]">
                          <p className="text-slate-500">Cash / UPI Collected</p>
                          <p className="font-mono-num mt-1 font-semibold text-slate-900 dark:text-white">
                            {formatINR(salesReport.daily.cashPaid)} /{' '}
                            {formatINR(salesReport.daily.upiPaid)}
                          </p>
                        </div>
                        <div className="rounded-xl bg-amber-50/70 p-3 dark:bg-amber-950/30">
                          <p className="text-amber-700 dark:text-amber-300">Pending Balance</p>
                          <p className="font-mono-num mt-1 font-bold text-amber-800 dark:text-amber-200">
                            {formatINR(salesReport.daily.pendingBalance)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Monthly Report */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-cyan-500/20 dark:bg-[#0B1734]">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-[#050C24] dark:text-white">
                          Monthly Sales Report
                        </h3>
                        <input
                          type="month"
                          value={reportMonth}
                          onChange={(e) => setReportMonth(e.target.value)}
                          className="font-mono-num h-9 rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-xs dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                        />
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                        <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#050C24]">
                          <p className="text-slate-500">Monthly Bookings</p>
                          <p className="font-mono-num mt-1 text-xl font-bold text-[#050C24] dark:text-white">
                            {salesReport.monthly.count}
                          </p>
                        </div>
                        <div className="rounded-xl bg-emerald-50/70 p-3 dark:bg-emerald-950/30">
                          <p className="text-emerald-700 dark:text-emerald-300">Monthly Collected</p>
                          <p className="font-mono-num mt-1 text-xl font-bold text-emerald-800 dark:text-emerald-200">
                            {formatINR(salesReport.monthly.paid)}
                          </p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#050C24]">
                          <p className="text-slate-500">Cash / UPI Collected</p>
                          <p className="font-mono-num mt-1 font-semibold text-slate-900 dark:text-white">
                            {formatINR(salesReport.monthly.cashPaid)} /{' '}
                            {formatINR(salesReport.monthly.upiPaid)}
                          </p>
                        </div>
                        <div className="rounded-xl bg-amber-50/70 p-3 dark:bg-amber-950/30">
                          <p className="text-amber-700 dark:text-amber-300">Monthly Pending</p>
                          <p className="font-mono-num mt-1 font-bold text-amber-800 dark:text-amber-200">
                            {formatINR(salesReport.monthly.pendingBalance)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Desk-wise Breakdown */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-cyan-500/20 dark:bg-[#0B1734]">
                    <h3 className="font-display text-sm font-bold text-[#050C24] dark:text-white">
                      Monthly Desk Breakdown ({reportMonth})
                    </h3>
                    {salesReport.byDesk.length === 0 ? (
                      <p className="mt-3 text-xs text-slate-500">
                        No bookings recorded for this month yet.
                      </p>
                    ) : (
                      <div className="mt-3 divide-y divide-slate-100 text-xs dark:divide-cyan-500/10">
                        {salesReport.byDesk.map((row) => (
                          <div
                            key={row.desk.id}
                            className="flex items-center justify-between gap-3 py-2"
                          >
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {row.desk.name.en}
                            </span>
                            <span className="font-mono-num text-slate-600 dark:text-slate-300">
                              {row.count} orders · Paid: <strong>{formatINR(row.paid)}</strong>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 9: SMART NOTIFICATION & GOVERNMENT JOB ALERT CENTER */}
              {activeTab === 'notifications' && authToken && (
                <AdminNotificationCenter
                  authToken={authToken}
                  lang={lang}
                  onNotify={showNotification}
                  onPublicNotificationsChanged={onNotificationsChanged}
                />
              )}

              {/* TAB 10: BUSINESS REGISTRATION & CREDENTIALS */}
              {activeTab === 'credentials' && authToken && (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-cyan-500/25 bg-[#050C24] p-5 text-white shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-bold tracking-[0.16em] text-cyan-300 uppercase">
                          {lang === 'hi'
                            ? 'प्रोप्राइटर पंजीकरण प्रबंधन'
                            : 'Proprietor Registration Manager'}
                        </p>
                        <h3 className="font-display mt-1 text-lg font-bold text-white">
                          {lang === 'hi'
                            ? 'व्यवसाय पंजीकरण एवं पहचान विवरण (Business Credentials)'
                            : 'Business Registration & Credentials'}
                        </h3>
                        <p className="mt-1 max-w-2xl text-xs text-slate-300">
                          {lang === 'hi'
                            ? 'यहाँ अपडेट किए गए विवरण About Us अनुभाग और वेबसाइट फ़ुटर में तुरंत प्रदर्शित होते हैं। यह केवल निजी व्यवसाय के पंजीकरण विवरण के रूप में दिखाया जाता है।'
                            : 'Details saved here update both the About Us Business Credentials cards and the compact Footer credentials strip. Displayed strictly as private business registration records.'}
                        </p>
                      </div>
                      {effectiveCredentials.updatedAt && (
                        <div className="rounded-xl border border-cyan-400/25 bg-white/5 px-3 py-2 text-right text-[11px] text-slate-300">
                          <div className="text-cyan-300">
                            {lang === 'hi' ? 'अंतिम अपडेट' : 'Last Updated'}
                          </div>
                          <div className="font-mono-num mt-0.5 text-white">
                            {new Date(effectiveCredentials.updatedAt).toLocaleString('en-IN')}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-5 lg:grid-cols-12">
                    <form
                      onSubmit={handleSaveBusinessCredentials}
                      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7 dark:border-cyan-500/20 dark:bg-[#0B1734]"
                    >
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                          {lang === 'hi'
                            ? 'व्यवसाय का नाम (Business Name)'
                            : 'Business Name'}
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={120}
                          value={credBusinessName}
                          onChange={(e) => setCredBusinessName(e.target.value)}
                          placeholder="NEHA ENTERPRISE, LAUKAHA"
                          className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-900 focus:border-cyan-600 focus:bg-white focus:outline-none dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                          {lang === 'hi'
                            ? 'व्यवसाय का स्थान (Business Location)'
                            : 'Business Location'}
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={160}
                          value={credBusinessLocation}
                          onChange={(e) => setCredBusinessLocation(e.target.value)}
                          placeholder="Laukaha, Madhubani, Bihar, India"
                          className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 focus:border-cyan-600 focus:bg-white focus:outline-none dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {lang === 'hi'
                              ? 'उद्यम पंजीकरण संख्या (Udyam Reg. No.)'
                              : 'Udyam Registration Number'}
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={40}
                            value={credUdyamNumber}
                            onChange={(e) => setCredUdyamNumber(e.target.value)}
                            placeholder="UDYAM-BR-20-0056754"
                            className="font-mono-num mt-1.5 h-10 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-900 focus:border-cyan-600 focus:bg-white focus:outline-none dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {lang === 'hi'
                              ? 'CSC पंजीकरण / VLE ID'
                              : 'CSC Registration / VLE ID'}
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={40}
                            value={credCscVleId}
                            onChange={(e) => setCredCscVleId(e.target.value)}
                            placeholder="527153690016"
                            className="font-mono-num mt-1.5 h-10 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-900 focus:border-cyan-600 focus:bg-white focus:outline-none dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                          />
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-600 dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-slate-300">
                        {lang === 'hi'
                          ? 'पारदर्शिता नोट: सार्वजनिक वेबसाइट पर ये पंजीकरण संख्याएँ केवल एक स्वतंत्र निजी सेवा केंद्र की जानकारी के रूप में दिखाई जाती हैं — किसी सरकारी स्वामित्व, साझेदारी या स्वीकृति का दावा नहीं किया जाता।'
                          : 'Transparency note: Public display presents these registration numbers strictly as independent private enterprise records—never claiming government ownership, partnership, or approval.'}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={handleResetDefaultCredentials}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-cyan-500/25 dark:bg-[#071127] dark:text-slate-200 dark:hover:bg-[#0D1C3D]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          {lang === 'hi' ? 'सत्यापित डिफ़ॉल्ट रीसेट करें' : 'Reset Verified Defaults'}
                        </button>

                        <button
                          type="submit"
                          disabled={savingCredentials}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#0891B2] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0E7490] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Save className="h-3.5 w-3.5" />
                          {savingCredentials
                            ? lang === 'hi'
                              ? 'सेव हो रहा है...'
                              : 'Saving...'
                            : lang === 'hi'
                              ? 'पंजीकरण विवरण सेव करें'
                              : 'Save Business Credentials'}
                        </button>
                      </div>
                    </form>

                    {/* Live Preview */}
                    <div className="space-y-3.5 lg:col-span-5">
                      <p className="text-[11px] font-bold tracking-[0.14em] text-slate-500 uppercase dark:text-cyan-300">
                        {lang === 'hi' ? 'लाइव सार्वजनिक प्रीव्यू' : 'Live Public Preview'}
                      </p>

                      {/* Prominent Udyam Card Preview */}
                      <div className="rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-[#050C24] via-[#0B1E4B] to-[#0E3168] p-4 text-white shadow-md">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold tracking-[0.14em] text-cyan-300 uppercase">
                            Udyam Registration (MSME)
                          </span>
                          <span className="rounded-md border border-cyan-400/30 bg-cyan-400/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                            Prominent Card
                          </span>
                        </div>
                        <p className="font-mono-num mt-2 text-base font-bold tracking-wide text-white">
                          {credUdyamNumber || '—'}
                        </p>
                        <p className="mt-2 text-xs font-semibold text-cyan-200">
                          {credBusinessName || '—'}
                        </p>
                        <p className="text-[11px] text-slate-300">{credBusinessLocation || '—'}</p>
                      </div>

                      {/* Separate CSC Card Preview */}
                      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-cyan-500/25 dark:bg-[#0B1734]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold tracking-[0.14em] text-[#0891B2] uppercase dark:text-cyan-300">
                            CSC Registration / VLE ID
                          </span>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-[#050C24] dark:text-slate-300">
                            Separate Card
                          </span>
                        </div>
                        <p className="font-mono-num mt-2 text-base font-bold tracking-wide text-[#050C24] dark:text-white">
                          {credCscVleId || '—'}
                        </p>
                        <p className="mt-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {credBusinessName || '—'}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {credBusinessLocation || '—'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Sub-Modal: Edit Pricing Item */}
      {editingPriceItem && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingPriceItem(null);
          }}
        >
          <form
            onSubmit={handleSavePriceItem}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-cyan-500/25 bg-white p-6 shadow-2xl dark:bg-[#0B1734]"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-[#050C24] dark:text-white">
                  Edit Price: {editingPriceItem.itemName.en}
                </h3>
                <p className="text-xs text-slate-500">{editingPriceItem.itemName.hi}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingPriceItem(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Service Charge (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={editServiceCharge}
                  onChange={(e) => setEditServiceCharge(e.target.value)}
                  placeholder="Not set"
                  className="font-mono-num mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Govt Fee (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={editGovtFee}
                  onChange={(e) => setEditGovtFee(e.target.value)}
                  placeholder="Variable / N/A"
                  className="font-mono-num mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Additional (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={editAdditionalCharges}
                  onChange={(e) => setEditAdditionalCharges(e.target.value)}
                  className="font-mono-num mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                />
              </div>
            </div>

            <label className="mt-3 flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={editGovtFeeApplicable}
                onChange={(e) => setEditGovtFeeApplicable(e.target.checked)}
              />
              <span>Government / Portal Fee applies in addition to Service Charge</span>
            </label>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Pricing Type
                </label>
                <select
                  value={editPricingType}
                  onChange={(e) => setEditPricingType(e.target.value as PricingType)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                >
                  <option value="fixed">Fixed Price</option>
                  <option value="starting">Starting Price</option>
                  <option value="custom_quotation">Custom Quotation</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Approval Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as PricingApprovalStatus)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                >
                  <option value="not_finalized">Price Not Finalized</option>
                  <option value="draft">Draft (Admin Only)</option>
                  <option value="pending_approval">Pending Approval</option>
                  <option value="approved">Approved</option>
                  <option value="published">Published Live</option>
                </select>
              </div>
            </div>

            <div className="mt-3">
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                Change Reason / History Note
              </label>
              <input
                type="text"
                value={editHistoryNote}
                onChange={(e) => setEditHistoryNote(e.target.value)}
                placeholder="e.g. Proprietor approved rate revision"
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
              />
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingPriceItem(null)}
                className="h-10 cursor-pointer rounded-xl border border-slate-300 px-4 text-xs font-semibold text-slate-700 dark:border-cyan-500/25 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 cursor-pointer rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-5 text-xs font-semibold text-white"
              >
                Save Price Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sub-Modal: Price History */}
      {historyPriceItem && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setHistoryPriceItem(null);
          }}
        >
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-cyan-500/25 bg-white p-6 shadow-2xl dark:bg-[#0B1734]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-[#050C24] dark:text-white">
                  Price History — {historyPriceItem.itemName.en}
                </h3>
                <p className="text-xs text-slate-500">Audit trail of edits &amp; approvals</p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryPriceItem(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {(historyPriceItem.priceHistory || []).length === 0 ? (
              <p className="mt-4 text-xs text-slate-500">
                No price edits recorded yet (Price Not Finalized).
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5 text-xs">
                {(historyPriceItem.priceHistory || []).map((h) => (
                  <li
                    key={h.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-cyan-500/15 dark:bg-[#050C24]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#1D4ED8] uppercase dark:text-cyan-300">
                        {h.action.replace(/_/g, ' ')}
                      </span>
                      <span className="font-mono-num text-[10px] text-slate-500">
                        {new Date(h.timestamp).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-700 dark:text-slate-200">
                      Service Charge:{' '}
                      {h.previousServiceCharge !== null ? formatINR(h.previousServiceCharge) : '—'}{' '}
                      → {h.newServiceCharge !== null ? formatINR(h.newServiceCharge) : '—'} ·
                      Status: {h.previousStatus} → <strong>{h.newStatus}</strong>
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      By: {h.actor}
                      {h.note ? ` · ${h.note}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Sub-Modal: Manage Booking Status, Confirmed Pricing & Payment */}
      {editingBooking && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingBooking(null);
          }}
        >
          <form
            onSubmit={handleSaveBookingUpdate}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-cyan-500/25 bg-white p-6 shadow-2xl dark:bg-[#0B1734]"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-[#050C24] dark:text-white">
                  Manage Booking {editingBooking.refId}
                </h3>
                <p className="text-xs text-slate-500">
                  {editingBooking.customerName} · {editingBooking.serviceNameEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingBooking(null)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Order Tracking Status (8 Stages)
                </label>
                <select
                  value={bkStatus}
                  onChange={(e) => setBkStatus(e.target.value as OrderStatus)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                >
                  {ORDER_STATUS_FLOW.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label.en}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Confirmed Service Charge (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={bkServiceCharge}
                    onChange={(e) => setBkServiceCharge(e.target.value)}
                    placeholder="Pending"
                    className="font-mono-num mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Govt Fee (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={bkGovtFee}
                    onChange={(e) => setBkGovtFee(e.target.value)}
                    placeholder="0 / N/A"
                    className="font-mono-num mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Additional Charges (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={bkAdditional}
                    onChange={(e) => setBkAdditional(e.target.value)}
                    className="font-mono-num mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Pickup / Delivery Charge (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={bkDeliveryCharge}
                    onChange={(e) => setBkDeliveryCharge(e.target.value)}
                    placeholder="0 / Confirm"
                    className="font-mono-num mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-3 dark:border-cyan-500/15">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Payment Verification Status
                  </label>
                  <select
                    value={bkPaymentStatus}
                    onChange={(e) => setBkPaymentStatus(e.target.value as PaymentStatus)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="partially_paid">Partially Paid</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Amount Paid (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={bkAmountPaid}
                    onChange={(e) => setBkAmountPaid(e.target.value)}
                    className="font-mono-num mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Status Update Note (optional)
                </label>
                <input
                  type="text"
                  value={bkStatusNote}
                  onChange={(e) => setBkStatusNote(e.target.value)}
                  placeholder="e.g. Verified UPI payment at shop counter"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-cyan-500/25 dark:bg-[#050C24] dark:text-white"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingBooking(null)}
                className="h-10 cursor-pointer rounded-xl border border-slate-300 px-4 text-xs font-semibold text-slate-700 dark:border-cyan-500/25 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 cursor-pointer rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-5 text-xs font-semibold text-white"
              >
                Save Order &amp; Payment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
