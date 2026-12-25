import type { Timestamp } from 'firebase/firestore';

export type Language = 'en' | 'hi';

export type NavTab = 'home' | 'discover' | 'reels' | 'studio' | 'tracker' | 'video' | 'settings';

export type CoverKey =
  | 'travel'
  | 'lifestyle'
  | 'fashion'
  | 'gradient-rose'
  | 'gradient-violet'
  | 'gradient-obsidian';

export type ReportReason = 'spam' | 'fake' | 'harassment' | 'inappropriate';

export const VALIDATION = {
  idRegex: /^[a-zA-Z0-9_-]+$/,
  handleRegex: /^[a-zA-Z0-9._]*$/,
  nonEmptyHandleRegex: /^[a-zA-Z0-9._]+$/,
  dateKeyRegex: /^\d{4}-\d{2}-\d{2}$/,
  reelUrlRegex: /^https:\/\/(www\.)?instagram\.com\/(reel|reels|p)\/[a-zA-Z0-9_-]+.*$/,
  maxDisplayName: 80,
  maxHandle: 32,
  maxNiche: 40,
  maxBio: 220,
  maxReelTitle: 100,
  maxReelCaption: 260,
  maxReelUrl: 240,
  maxNote: 200,
  maxReportDetails: 300,
} as const;

export interface UserAccount {
  uid: string;
  email: string;
  displayName: string;
  instagramHandle: string;
  niche: string;
  bio: string;
  language: Language;
  points: number;
  streakDays: number;
  lastTaskDate: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface PublicProfile {
  uid: string;
  displayName: string;
  instagramHandle: string;
  niche: string;
  bio: string;
  points: number;
  likesCount: number;
  isPublic: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface ReelPromotion {
  id: string;
  ownerId: string;
  creatorName: string;
  instagramHandle: string;
  title: string;
  caption: string;
  reelUrl: string;
  niche: string;
  coverKey: CoverKey;
  isPublic: boolean;
  likesCount: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface GrowthEntry {
  id: string;
  ownerId: string;
  dateKey: string;
  followers: number;
  following: number;
  note: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface UserBlock {
  ownerId: string;
  blockedUid: string;
  blockedHandle: string;
  createdAt: Timestamp | null;
}

export interface ModerationReport {
  id: string;
  reporterUid: string;
  targetType: 'profile' | 'reel';
  targetId: string;
  targetHandle: string;
  reason: ReportReason;
  details: string;
  status: 'open' | 'reviewed' | 'dismissed';
  createdAt: Timestamp | null;
}

export function cleanHandle(raw: string): string {
  return raw.trim().replace(/^@+/, '').replace(/[^a-zA-Z0-9._]/g, '').slice(0, VALIDATION.maxHandle);
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}
