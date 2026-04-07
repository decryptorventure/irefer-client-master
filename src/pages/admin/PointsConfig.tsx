import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { usePointsConfig, useUpdatePointsConfig } from '@/hooks/use-admin';
import { toast } from '@frontend-team/ui-kit';
import { Save, RotateCcw, Settings, Flame, Zap, DollarSign } from 'lucide-react';
import type { PointsConfig } from '@/types';

export function PointsConfigPage() {
  const { data: config, isLoading } = usePointsConfig();
  const updateMutation = useUpdatePointsConfig();

  const [localConfig, setLocalConfig] = useState<PointsConfig | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  // Sync remote config to local state
  useEffect(() => {
    if (config && !localConfig) {
      setLocalConfig(JSON.parse(JSON.stringify(config)));
    }
  }, [config, localConfig]);

  const handleRuleChange = (
    ruleId: string,
    field: 'juniorPoints' | 'middlePoints' | 'seniorPoints',
    value: string
  ) => {
    if (!localConfig) return;
    const updated = {
      ...localConfig,
      rules: localConfig.rules.map((r) =>
        r.id === ruleId ? { ...r, [field]: Number(value) || 0 } : r
      ),
    };
    setLocalConfig(updated);
    setHasChanges(true);
  };

  const handleHotBonusChange = (value: string) => {
    if (!localConfig) return;
    setLocalConfig({ ...localConfig, hotBonusPoints: Number(value) || 0 });
    setHasChanges(true);
  };

  const handleRateChange = (value: string) => {
    if (!localConfig) return;
    setLocalConfig({ ...localConfig, budgetRatePerPoint: Number(value) || 0 });
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!localConfig) return;
    try {
      await updateMutation.mutateAsync(localConfig);
      toast.success('Đã lưu cấu hình điểm thành công!');
      setHasChanges(false);
    } catch {
      toast.error('Không thể lưu cấu hình');
    }
  };

  const handleReset = () => {
    if (config) {
      setLocalConfig(JSON.parse(JSON.stringify(config)));
      setHasChanges(false);
    }
  };

  if (isLoading || !localConfig) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 bg-muted rounded-xl" />
        <div className="h-64 bg-muted rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Settings className="h-8 w-8 text-indigo-500" />
            Cấu hình điểm
          </h1>
          <p className="text-muted-foreground mt-1">
            Quản lý bảng điểm thưởng theo seniority, Hot Bonus và rate quy đổi ngân sách.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasChanges && (
            <Badge variant="warning" className="bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
              Chưa lưu
            </Badge>
          )}
          <Button variant="border" onClick={handleReset} disabled={!hasChanges}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Hoàn tác
          </Button>
          <Button
            onClick={handleSave}
            disabled={!hasChanges || updateMutation.isPending}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            <Save className="h-4 w-4 mr-2" />
            {updateMutation.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
          </Button>
        </div>
      </div>

      {/* Points Matrix Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-indigo-500" />
            Bảng điểm theo Seniority (POINTS_MATRIX)
          </CardTitle>
          <CardDescription>
            Điểm tự động cộng khi TA chuyển trạng thái ứng viên trên iHiring.
            Auto-trigger: CV Qualified → Tham gia PV → Onboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[200px]">Giai đoạn</TableHead>
                  <TableHead className="text-center min-w-[120px]">
                    <div className="flex flex-col items-center gap-0.5">
                      <span>Junior</span>
                      <span className="text-xs text_tertiary font-normal">Mới bắt đầu</span>
                    </div>
                  </TableHead>
                  <TableHead className="text-center min-w-[120px]">
                    <div className="flex flex-col items-center gap-0.5">
                      <span>Middle</span>
                      <span className="text-xs text_tertiary font-normal">Trung cấp</span>
                    </div>
                  </TableHead>
                  <TableHead className="text-center min-w-[120px]">
                    <div className="flex flex-col items-center gap-0.5">
                      <span>Senior</span>
                      <span className="text-xs text_tertiary font-normal">Cao cấp</span>
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {localConfig.rules.map((rule) => (
                  <TableRow key={rule.id}>
                    <TableCell>
                      <div className="font-medium">{rule.label}</div>
                      <div className="text-xs text_tertiary">Event: {rule.event}</div>
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        className="w-20 mx-auto text-center"
                        value={rule.juniorPoints}
                        onChange={(e) => handleRuleChange(rule.id, 'juniorPoints', e.target.value)}
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        className="w-20 mx-auto text-center"
                        value={rule.middlePoints}
                        onChange={(e) => handleRuleChange(rule.id, 'middlePoints', e.target.value)}
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        className="w-20 mx-auto text-center"
                        value={rule.seniorPoints}
                        onChange={(e) => handleRuleChange(rule.id, 'seniorPoints', e.target.value)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Hot Bonus & Budget Rate */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Hot Bonus */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-500" />
              Hot Bonus
            </CardTitle>
            <CardDescription>
              Điểm thưởng thêm khi ứng viên Onboard vào vị trí Hot (isHot = true).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Label htmlFor="hot-bonus" className="whitespace-nowrap text-sm font-medium">
                Điểm Hot Bonus:
              </Label>
              <Input
                id="hot-bonus"
                type="number"
                min="0"
                className="w-32"
                value={localConfig.hotBonusPoints}
                onChange={(e) => handleHotBonusChange(e.target.value)}
              />
              <span className="text-sm text_secondary">điểm</span>
            </div>
          </CardContent>
        </Card>

        {/* Budget Rate */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-emerald-500" />
              Rate quy đổi ngân sách
            </CardTitle>
            <CardDescription>
              Đơn giá VND cho mỗi 1 điểm — dùng để dự báo ngân sách trên Dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Label htmlFor="budget-rate" className="whitespace-nowrap text-sm font-medium">
                Rate:
              </Label>
              <Input
                id="budget-rate"
                type="number"
                min="0"
                step="10000"
                className="w-40"
                value={localConfig.budgetRatePerPoint}
                onChange={(e) => handleRateChange(e.target.value)}
              />
              <span className="text-sm text_secondary">VND / 1 điểm</span>
            </div>
            <p className="text-xs text_tertiary mt-3">
              Ví dụ: {new Intl.NumberFormat('vi-VN').format(localConfig.budgetRatePerPoint)}đ/điểm ×
              10 điểm = {new Intl.NumberFormat('vi-VN').format(localConfig.budgetRatePerPoint * 10)}đ
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
