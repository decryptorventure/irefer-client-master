import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useUpdateReferralStatus } from '@/hooks/use-admin';
import { REFERRAL_STATUS_LABELS } from '@/lib/referral-status-utils';
import { POINTS_MATRIX } from '@/lib/points-utils';
import { toast } from '@frontend-team/ui-kit';
import type { AdminReferral, ReferralStatus } from '@/types';
import { ArrowRight, Zap } from 'lucide-react';

// Point trigger labels for auto-trigger display
const POINT_TRIGGER_LABELS: Partial<Record<ReferralStatus, string>> = {
  screening: 'CV Qualified',
  interview_1: 'Tham gia PV',
  onboarded: 'Onboard',
};

const STATUS_OPTIONS: ReferralStatus[] = [
  'submitted',
  'screening',
  'interview_1',
  'interview_2',
  'offer_sent',
  'onboarded',
  'rejected',
];

interface StatusUpdateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  referral: AdminReferral;
}

export function StatusUpdateDialog({ open, onOpenChange, referral }: StatusUpdateDialogProps) {
  const [newStatus, setNewStatus] = useState<ReferralStatus | ''>('');
  const [note, setNote] = useState('');
  const mutation = useUpdateReferralStatus();

  // Calculate auto-trigger points preview
  const seniority = (() => {
    // Infer from job title as mock; real backend uses job.seniorityLevel
    if (referral.jobTitle.toLowerCase().includes('senior')) return 'senior';
    if (referral.jobTitle.toLowerCase().includes('junior')) return 'junior';
    return 'middle';
  })() as keyof typeof POINTS_MATRIX;

  const previewPoints = newStatus && newStatus in POINTS_MATRIX[seniority]
    ? (POINTS_MATRIX[seniority] as Record<string, number>)[newStatus === 'interview_1' ? 'interview' : newStatus === 'onboarded' ? 'onboard' : newStatus] ?? 0
    : 0;

  const triggerLabel = newStatus ? POINT_TRIGGER_LABELS[newStatus as ReferralStatus] : null;

  const handleConfirm = async () => {
    if (!newStatus) return;
    try {
      await mutation.mutateAsync({
        referralId: referral.id,
        newStatus: newStatus as ReferralStatus,
        note,
      });
      toast.success(`Đã chuyển trạng thái ${referral.candidateName} sang "${REFERRAL_STATUS_LABELS[newStatus as ReferralStatus]}"`);
      onOpenChange(false);
      setNewStatus('');
      setNote('');
    } catch {
      toast.error('Không thể cập nhật trạng thái');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Chuyển trạng thái ứng viên</DialogTitle>
          <DialogDescription>
            Cập nhật trạng thái cho <strong>{referral.candidateName}</strong> — {referral.jobTitle}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Current status */}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <div className="text-sm text_secondary">Trạng thái hiện tại:</div>
            <Badge variant="default">{REFERRAL_STATUS_LABELS[referral.status]}</Badge>
          </div>

          {/* New status selector */}
          <div className="space-y-2">
            <Label>Trạng thái mới</Label>
            <Select value={newStatus} onValueChange={(v) => setNewStatus(v as ReferralStatus)}>
              <SelectTrigger>
                <SelectValue placeholder="Chọn trạng thái..." />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.filter((s) => s !== referral.status).map((status) => (
                  <SelectItem key={status} value={status}>
                    {REFERRAL_STATUS_LABELS[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Auto-trigger points preview */}
          {triggerLabel && previewPoints > 0 && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800">
              <Zap className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <div className="flex-1">
                <div className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                  Auto-Trigger: {triggerLabel}
                </div>
                <div className="text-xs text-indigo-600 dark:text-indigo-400">
                  Tự động cộng <strong>+{previewPoints}đ</strong> cho iKamer{' '}
                  <strong>{referral.referrerName}</strong> (Seniority: {seniority})
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-indigo-400" />
            </div>
          )}

          {/* Note */}
          <div className="space-y-2">
            <Label>Ghi chú (tuỳ chọn)</Label>
            <Textarea
              placeholder="Ghi chú thêm về thay đổi trạng thái..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="border" onClick={() => onOpenChange(false)}>
            Huỷ
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!newStatus || mutation.isPending}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            {mutation.isPending ? 'Đang xử lý...' : 'Xác nhận'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
