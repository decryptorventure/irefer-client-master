import type { ReferralStatus, Referral } from './referral-types';

// ── Referral Source Channel ────────────────────────
export type ReferralSource = 'facebook' | 'linkedin' | 'direct' | 'website' | 'other';

export const REFERRAL_SOURCE_LABELS: Record<ReferralSource, string> = {
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  direct: 'Gửi trực tiếp',
  website: 'Website',
  other: 'Khác',
};

// ── Admin-extended Referral ────────────────────────
export interface AdminReferral extends Referral {
  referrerName: string;
  referrerDepartment: string;
  referralSource?: ReferralSource;
  isOverridden?: boolean;
  overrideNote?: string;
  overriddenBy?: string;
  overriddenAt?: string;
}

// ── Status update payload ──────────────────────────
export interface StatusUpdatePayload {
  referralId: string;
  newStatus: ReferralStatus;
  note?: string;
}

// ── Override points payload ────────────────────────
export interface OverridePointsPayload {
  referralId: string;
  points: number;
  reason: string;
}

// ── Admin analytics ────────────────────────────────
export interface AdminAnalytics {
  totalIKamers: number;
  activeIKamers: number;
  activePercentage: number;
  totalCVsThisMonth: number;
  totalCVsLastMonth: number;
  cvGrowthRate: number;
  totalOnboardsThisMonth: number;
  totalPointsAwarded: number;

  sourceDistribution: SourceStat[];
  currentPipelineValue: number;
  estimatedBudget: number;
  budgetRate: number; // VND per point — configurable
  pipelineByStage: PipelineStageStat[];
  monthlyTrends: MonthlyTrend[];
}

export interface SourceStat {
  source: ReferralSource;
  label: string;
  count: number;
  percentage: number;
}

export interface PipelineStageStat {
  stage: string;
  label: string;
  count: number;
  estimatedPoints: number;
  estimatedBudgetVND: number;
}

export interface MonthlyTrend {
  month: string;
  referralCount: number;
  onboardCount: number;
  pointsAwarded: number;
}

// ── Points config (editable by admin) ──────────────
export interface PointsConfigRule {
  id: string;
  event: string;
  label: string;
  juniorPoints: number;
  middlePoints: number;
  seniorPoints: number;
}

export interface PointsConfig {
  rules: PointsConfigRule[];
  hotBonusPoints: number;
  budgetRatePerPoint: number; // VND per 1 point
}

// ── Admin referral list params ─────────────────────
export interface AdminReferralListParams {
  search?: string;
  status?: ReferralStatus;
  referralSource?: ReferralSource;
  page?: number;
  pageSize?: number;
}
