import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useOverridePoints } from '@/hooks/use-admin';
import { toast } from '@frontend-team/ui-kit';
import type { AdminReferral } from '@/types';
import { AlertTriangle, Shield } from 'lucide-react';

interface OverridePointsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  referral: AdminReferral;
}

export function OverridePointsDialog({ open, onOpenChange, referral }: OverridePointsDialogProps) {
  const [points, setPoints] = useState<string>('');
  const [reason, setReason] = useState('');
  const mutation = useOverridePoints();

  const isValid = Number(points) > 0 && reason.trim().length > 0;

  const handleConfirm = async () => {
    if (!isValid) return;
    try {
      await mutation.mutateAsync({
        referralId: referral.id,
        points: Number(points),
        reason: reason.trim(),
      });
      toast.success(`Đã override +${points}đ cho iKamer ${referral.referrerName}`);
      onOpenChange(false);
      setPoints('');
      setReason('');
    } catch {
      toast.error('Không thể override điểm');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-amber-500" />
            Override Điểm Thưởng
          </DialogTitle>
          <DialogDescription>
            Ghi đè điểm thủ công cho trường hợp CV trùng nhưng vẫn tính điểm khuyến khích cho iKamer.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Referral info */}
          <div className="p-3 rounded-lg bg-muted/50 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text_secondary">Ứng viên:</span>
              <span className="font-medium">{referral.candidateName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text_secondary">Vị trí:</span>
              <span className="font-medium">{referral.jobTitle}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text_secondary">Người giới thiệu:</span>
              <span className="font-medium">{referral.referrerName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text_secondary">Điểm hiện tại:</span>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">{referral.totalPointsEarned}đ</span>
            </div>
          </div>

          {/* Warning */}
          <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800">
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-700 dark:text-amber-300">
              Điểm override sẽ được <strong>cộng thêm</strong> vào tổng điểm của iKamer{' '}
              <strong>{referral.referrerName}</strong>. Thao tác này sẽ được ghi lại trong hệ thống.
            </div>
          </div>

          {/* Points input */}
          <div className="space-y-2">
            <Label htmlFor="override-points">Số điểm override</Label>
            <Input
              id="override-points"
              type="number"
              min="1"
              placeholder="Nhập số điểm..."
              value={points}
              onChange={(e) => setPoints(e.target.value)}
            />
          </div>

          {/* Reason (required) */}
          <div className="space-y-2">
            <Label htmlFor="override-reason">
              Lý do <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="override-reason"
              placeholder="Ví dụ: CV trùng với ứng viên cũ nhưng vẫn tính điểm khuyến khích..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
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
            disabled={!isValid || mutation.isPending}
            className="bg-amber-600 text-white hover:bg-amber-700"
          >
            {mutation.isPending ? 'Đang xử lý...' : `Override +${points || 0}đ`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
