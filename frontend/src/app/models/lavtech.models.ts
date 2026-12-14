export interface Product {
  id: string;
  name: string;
  category: 'cctv' | 'nvr' | 'power' | 'cables' | string;
  categoryLabel: string;
  brand: string;
  description: string;
  specs: string[];
  image: string;
  badge?: string;
  createdAt?: string;
}

export type InquiryStatus = 'new' | 'in_progress' | 'contacted' | 'completed' | 'resolved';

export interface InquiryData {
  id: string;
  firebaseDocId?: string;
  name: string;
  email: string;
  phone: string;
  service?: string;
  message: string;
  createdAt: string;
  status: InquiryStatus;
}

export interface AnnouncementConfig {
  id?: string;
  enabled: boolean;
  badge: string;
  message: string;
  linkText: string;
  linkUrl: string;
  theme: string;
  bgColor?: string;
  textColor?: string;
  fontSize?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | string;
  fontFamily?: 'sans' | 'serif' | 'mono' | string;
  fontWeight?: 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold' | string;
  updatedAt?: string;
}

export interface BackendHealth {
  success: boolean;
  backend: string;
  database: string;
  firebaseProject: string;
  firebaseSyncEnabled: boolean;
  productCount: number;
  inquiryCount: number;
  announcementConfigured: boolean;
}

export const CATEGORIES = [
  { id: 'all', label: 'All Hardware' },
  { id: 'cctv', label: 'CCTV Cameras' },
  { id: 'nvr', label: 'NVR & DVR' },
  { id: 'power', label: 'Power Supply & PoE' },
  { id: 'cables', label: 'Cables & Accessories' },
];

export const BRANDS = [
  'All',
  'CP Plus',
  'Hikvision',
  'Dahua',
  'Trueview',
  'Prama',
  'TP-Link',
  'D-Link',
  'Finolex',
  'Generic',
];

export const DEFAULT_ANNOUNCEMENT: AnnouncementConfig = {
  enabled: true,
  badge: 'SPECIAL OFFER',
  message: 'Welcome to Lav Tech',
  linkText: 'Claim Offer',
  linkUrl: '/contact',
  theme: 'amber',
  bgColor: '#f59e0b',
  textColor: 'auto',
  fontSize: 'sm',
  fontFamily: 'sans',
  fontWeight: 'semibold',
};
