import type {
  AdminReferral,
  AdminReferralListParams,
  AdminAnalytics,
  StatusUpdatePayload,
  OverridePointsPayload,
  PointsConfig,
} from '@/types';
import type { PaginatedResponse } from '@/types';
import { apiClient } from './api-client';
import { mockAdminReferrals, mockAdminAnalytics, mockPointsConfig } from './mock-data/mock-admin';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

/**
 * Get all referrals across all iKamers (admin view).
 * Backend: GET /admin/referrals
 */
export async function getAllReferrals(
  params?: AdminReferralListParams
): Promise<PaginatedResponse<AdminReferral>> {
  if (USE_MOCK) {
    await delay();
    let data = [...mockAdminReferrals];
    if (params?.status) data = data.filter((r) => r.status === params.status);
    if (params?.referralSource) data = data.filter((r) => r.referralSource === params.referralSource);
    if (params?.search) {
      const q = params.search.toLowerCase();
      data = data.filter(
        (r) =>
          r.candidateName.toLowerCase().includes(q) ||
          r.jobTitle.toLowerCase().includes(q) ||
          r.referrerName.toLowerCase().includes(q)
      );
    }
    return { data, total: data.length, page: params?.page ?? 1, pageSize: params?.pageSize ?? 20 };
  }
  const { data } = await apiClient.get<PaginatedResponse<AdminReferral>>('/admin/referrals', { params });
  return data;
}

/**
 * Update referral status (TA admin manually triggers).
 * This also auto-awards points based on POINTS_MATRIX.
 * Backend: PUT /admin/referrals/:id/status
 */
export async function updateReferralStatus(payload: StatusUpdatePayload): Promise<AdminReferral> {
  if (USE_MOCK) {
    await delay(600);
    const ref = mockAdminReferrals.find((r) => r.id === payload.referralId);
    if (!ref) throw new Error(`Referral ${payload.referralId} not found`);
    ref.status = payload.newStatus;
    ref.updatedAt = new Date().toISOString();
    return { ...ref };
  }
  const { data } = await apiClient.put<AdminReferral>(
    `/admin/referrals/${payload.referralId}/status`,
    payload
  );
  return data;
}

/**
 * Override points for a referral (e.g., duplicate CV but still award).
 * Backend: POST /admin/referrals/:id/override-points
 */
export async function overridePoints(payload: OverridePointsPayload): Promise<AdminReferral> {
  if (USE_MOCK) {
    await delay(600);
    const ref = mockAdminReferrals.find((r) => r.id === payload.referralId);
    if (!ref) throw new Error(`Referral ${payload.referralId} not found`);
    ref.isOverridden = true;
    ref.overrideNote = payload.reason;
    ref.overriddenBy = 'TA Admin (Mock)';
    ref.overriddenAt = new Date().toISOString();
    ref.totalPointsEarned += payload.points;
    return { ...ref };
  }
  const { data } = await apiClient.post<AdminReferral>(
    `/admin/referrals/${payload.referralId}/override-points`,
    payload
  );
  return data;
}

/**
 * Get admin analytics dashboard data.
 * Backend: GET /admin/analytics
 */
export async function getAdminAnalytics(): Promise<AdminAnalytics> {
  if (USE_MOCK) {
    await delay(500);
    return mockAdminAnalytics;
  }
  const { data } = await apiClient.get<AdminAnalytics>('/admin/analytics');
  return data;
}

/**
 * Get and update points configuration.
 * Backend: GET /admin/points-config, PUT /admin/points-config
 */
export async function getPointsConfig(): Promise<PointsConfig> {
  if (USE_MOCK) {
    await delay(300);
    return mockPointsConfig;
  }
  const { data } = await apiClient.get<PointsConfig>('/admin/points-config');
  return data;
}

export async function updatePointsConfig(config: PointsConfig): Promise<PointsConfig> {
  if (USE_MOCK) {
    await delay(500);
    // Mutate in-place for mock
    Object.assign(mockPointsConfig, config);
    return { ...mockPointsConfig };
  }
  const { data } = await apiClient.put<PointsConfig>('/admin/points-config', config);
  return data;
}
