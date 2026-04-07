import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { AdminAnalytics } from '@/types';
import { DollarSign } from 'lucide-react';

interface BudgetForecastTableProps {
  analytics: AdminAnalytics | undefined;
}

function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(amount) + 'đ';
}

export function BudgetForecastTable({ analytics }: BudgetForecastTableProps) {
  if (!analytics) return null;

  const stages = analytics.pipelineByStage;
  const totalCount = stages.reduce((s, st) => s + st.count, 0);
  const totalPoints = stages.reduce((s, st) => s + st.estimatedPoints, 0);
  const totalBudget = stages.reduce((s, st) => s + st.estimatedBudgetVND, 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-emerald-500" />
              Dự báo ngân sách
            </CardTitle>
            <CardDescription>
              Dựa trên lượng CV đang trong pipeline • Rate: {formatVND(analytics.budgetRate)}/điểm
            </CardDescription>
          </div>
          <Badge variant="default" className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 text-base px-3 py-1">
            {formatVND(totalBudget)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Giai đoạn</TableHead>
                <TableHead className="text-center">Số ứng viên</TableHead>
                <TableHead className="text-center">Điểm tiềm năng</TableHead>
                <TableHead className="text-right">Ngân sách (VND)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stages.map((stage) => (
                <TableRow key={stage.stage}>
                  <TableCell className="font-medium">{stage.label}</TableCell>
                  <TableCell className="text-center">{stage.count}</TableCell>
                  <TableCell className="text-center">
                    {stage.estimatedPoints > 0 ? (
                      <span className="text-indigo-600 dark:text-indigo-400 font-medium">
                        {stage.estimatedPoints}đ
                      </span>
                    ) : (
                      <span className="text_tertiary">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {stage.estimatedBudgetVND > 0 ? formatVND(stage.estimatedBudgetVND) : '—'}
                  </TableCell>
                </TableRow>
              ))}
              {/* Totals row */}
              <TableRow className="bg-muted/50 font-bold">
                <TableCell>TỔNG CỘNG</TableCell>
                <TableCell className="text-center">{totalCount}</TableCell>
                <TableCell className="text-center text-indigo-600 dark:text-indigo-400">
                  {totalPoints}đ
                </TableCell>
                <TableCell className="text-right text-emerald-600 dark:text-emerald-400">
                  {formatVND(totalBudget)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
