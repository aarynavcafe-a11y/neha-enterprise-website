import type { BusinessCredentials } from '../types.ts';

const CREDENTIALS_STORAGE_KEY = 'neha-business-credentials-v1';

export const DEFAULT_BUSINESS_CREDENTIALS: BusinessCredentials = {
  businessName: 'NEHA ENTERPRISE, LAUKAHA',
  businessLocation: 'Laukaha, Madhubani, Bihar, India',
  udyamRegistrationNumber: 'UDYAM-BR-20-0056754',
  cscVleId: '527153690016',
};

export function loadCachedBusinessCredentials(): BusinessCredentials {
  try {
    const raw = localStorage.getItem(CREDENTIALS_STORAGE_KEY);
    if (!raw) return DEFAULT_BUSINESS_CREDENTIALS;
    const parsed = JSON.parse(raw) as Partial<BusinessCredentials>;
    return {
      businessName:
        typeof parsed.businessName === 'string' && parsed.businessName.trim()
          ? parsed.businessName.trim()
          : DEFAULT_BUSINESS_CREDENTIALS.businessName,
      businessLocation:
        typeof parsed.businessLocation === 'string' && parsed.businessLocation.trim()
          ? parsed.businessLocation.trim()
          : DEFAULT_BUSINESS_CREDENTIALS.businessLocation,
      udyamRegistrationNumber:
        typeof parsed.udyamRegistrationNumber === 'string' &&
        parsed.udyamRegistrationNumber.trim()
          ? parsed.udyamRegistrationNumber.trim()
          : DEFAULT_BUSINESS_CREDENTIALS.udyamRegistrationNumber,
      cscVleId:
        typeof parsed.cscVleId === 'string' && parsed.cscVleId.trim()
          ? parsed.cscVleId.trim()
          : DEFAULT_BUSINESS_CREDENTIALS.cscVleId,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : undefined,
      updatedBy: typeof parsed.updatedBy === 'string' ? parsed.updatedBy : undefined,
    };
  } catch {
    return DEFAULT_BUSINESS_CREDENTIALS;
  }
}

export function saveCachedBusinessCredentials(credentials: BusinessCredentials): void {
  try {
    localStorage.setItem(CREDENTIALS_STORAGE_KEY, JSON.stringify(credentials));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchPublicBusinessCredentials(): Promise<BusinessCredentials> {
  try {
    const res = await fetch('/api/public/business-credentials', {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return loadCachedBusinessCredentials();
    }
    const data = (await res.json()) as { credentials?: BusinessCredentials };
    if (data.credentials && data.credentials.businessName) {
      saveCachedBusinessCredentials(data.credentials);
      return data.credentials;
    }
    return loadCachedBusinessCredentials();
  } catch {
    return loadCachedBusinessCredentials();
  }
}

export async function updateAdminBusinessCredentials(
  token: string,
  payload: {
    businessName: string;
    businessLocation: string;
    udyamRegistrationNumber: string;
    cscVleId: string;
  }
): Promise<BusinessCredentials> {
  const res = await fetch('/api/admin/business-credentials', {
    method: 'PUT',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    credentials?: BusinessCredentials;
    error?: string;
  };
  if (!res.ok || !data.credentials) {
    throw new Error(data.error || `Failed to update business credentials (${res.status})`);
  }
  saveCachedBusinessCredentials(data.credentials);
  return data.credentials;
}
