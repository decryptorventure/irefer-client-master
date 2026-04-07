import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getAllReferrals,
  getAdminAnalytics,
  updateReferralStatus,
  overridePoints,
  getPointsConfig,
  updatePointsConfig,
} from '@/services/admin-service';
import type { AdminReferralListParams, StatusUpdatePayload, OverridePointsPayload, PointsConfig } from '@/types';

// ── Queries ────────────────────────────────────────

export function useAdminReferrals(params?: AdminReferralListParams) {
  return useQuery({
    queryKey: ['admin', 'referrals', params],
    queryFn: () => getAllReferrals(params),
  });
}

export function useAdminAnalytics() {
  return useQuery({
    queryKey: ['admin', 'analytics'],
    queryFn: getAdminAnalytics,
  });
}

export function usePointsConfig() {
  return useQuery({
    queryKey: ['admin', 'points-config'],
    queryFn: getPointsConfig,
  });
}

// ── Mutations ──────────────────────────────────────

export function useUpdateReferralStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: StatusUpdatePayload) => updateReferralStatus(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'referrals'] });
      qc.invalidateQueries({ queryKey: ['admin', 'analytics'] });
    },
  });
}

export function useOverridePoints() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: OverridePointsPayload) => overridePoints(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'referrals'] });
      qc.invalidateQueries({ queryKey: ['admin', 'analytics'] });
    },
  });
}

export function useUpdatePointsConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (config: PointsConfig) => updatePointsConfig(config),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'points-config'] });
    },
  });
}
