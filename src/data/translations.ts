
export type NotificationCategoryId =
  | 'application'
  | 'booking'
  | 'payment'
  | 'account'
  | 'system'
  | 'general'
  | 'promotion';

export const ALL_NOTIFICATION_CATEGORY_IDS: NotificationCategoryId[] = [
  'application',
  'booking',
  'payment',
  'account',
  'system',
  'general',
  'promotion',
];

export const NOTIFICATION_CATEGORIES = [
  {
    id: 'application',
    label: 'Application Updates',
    labelHi: 'आवेदन अपडेट',
  },
  {
    id: 'booking',
    label: 'Booking Updates',
    labelHi: 'बुकिंग अपडेट',
  },
  {
    id: 'payment',
    label: 'Payment Updates',
    labelHi: 'भुगतान अपडेट',
  },
  {
    id: 'account',
    label: 'Account Updates',
    labelHi: 'अकाउंट अपडेट',
  },
  {
    id: 'system',
    label: 'System Notifications',
    labelHi: 'सिस्टम सूचनाएँ',
  },
  {
    id: 'general',
    label: 'General Notifications',
    labelHi: 'सामान्य सूचनाएँ',
  },
  {
    id: 'promotion',
    label: 'Offers & Announcements',
    labelHi: 'ऑफर और घोषणाएँ',
  },
];

const JOB_CATEGORY_LABELS: Record<string, { en: string; hi: string }> = {
  pan: { en: 'PAN Card', hi: 'पैन कार्ड' },
  aadhaar: { en: 'Aadhaar Services', hi: 'आधार सेवाएँ' },
  passport: { en: 'Passport', hi: 'पासपोर्ट' },
  gst: { en: 'GST & ITR', hi: 'जीएसटी और आईटीआर' },
  certificate: { en: 'Certificates', hi: 'प्रमाण पत्र' },
  education: { en: 'Education', hi: 'शिक्षा' },
  printing: { en: 'Printing Services', hi: 'प्रिंटिंग सेवाएँ' },
  recharge: { en: 'Recharge & Bills', hi: 'रिचार्ज और बिल' },
  registration: { en: 'Registration', hi: 'रजिस्ट्रेशन' },
  other: { en: 'Other Services', hi: 'अन्य सेवाएँ' },
};

export const getJobCategoryLabel = (
  category: string,
  lang: 'en' | 'hi' = 'en'
): string => {
  const normalized = String(category || 'other').toLowerCase();
  const item = JOB_CATEGORY_LABELS[normalized];

  return item ? item[lang] : category || (lang === 'hi' ? 'अन्य सेवाएँ' : 'Other Services');
};

export const getNotificationCategoryLabel = (
  categoryId: string,
  lang: 'en' | 'hi' = 'en'
): string => {
  const category = NOTIFICATION_CATEGORIES.find(
    (item) => item.id === categoryId
  );

  if (!category) {
    return lang === 'hi' ? 'सामान्य सूचनाएँ' : 'General Notifications';
  }

  return lang === 'hi' ? category.labelHi : category.label;
};

