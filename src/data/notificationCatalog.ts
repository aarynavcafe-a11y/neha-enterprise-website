
export interface CustomerCategory {
  id: string;
  label: string;
  labelHi: string;
  description?: string;
}

export const DEFAULT_CUSTOMER_CATEGORIES: CustomerCategory[] = [
  {
    id: 'booking',
    label: 'Booking Updates',
    labelHi: 'बुकिंग अपडेट',
    description: 'Booking confirmation and status updates',
  },
  {
    id: 'payment',
    label: 'Payment Updates',
    labelHi: 'भुगतान अपडेट',
    description: 'Payment and receipt notifications',
  },
  {
    id: 'service',
    label: 'Service Updates',
    labelHi: 'सेवा अपडेट',
    description: 'Service progress and completion updates',
  },
  {
    id: 'delivery',
    label: 'Pickup & Delivery',
    labelHi: 'पिकअप और डिलीवरी',
    description: 'Pickup and delivery notifications',
  },
  {
    id: 'offers',
    label: 'Offers & Announcements',
    labelHi: 'ऑफर और घोषणाएँ',
    description: 'Business offers and announcements',
  },
];

