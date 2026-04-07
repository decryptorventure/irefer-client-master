import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import type { SourceStat } from '@/types';
import { REFERRAL_SOURCE_LABELS } from '@/types/admin-types';

const COLORS: Record<string, string> = {
  linkedin: '#0077B5',
  facebook: '#1877F2',
  direct: '#10B981',
  website: '#F59E0B',
  other: '#8B5CF6',
};

interface SourceDistributionChartProps {
  data: SourceStat[] | undefined;
}

export function SourceDistributionChart({ data }: SourceDistributionChartProps) {
  if (!data || data.length === 0) return null;

  const chartData = data.map((d) => ({
    name: REFERRAL_SOURCE_LABELS[d.source] ?? d.source,
    value: d.count,
    percentage: d.percentage,
    color: COLORS[d.source] ?? '#94A3B8',
  }));

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">Nguồn CV</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
                stroke="none"
              >
                {chartData.map((entry, idx) => (
                  <Cell key={`cell-${idx}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number, name: string) => [`${value} CV`, name]}
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  background: 'var(--popover)',
                  color: 'var(--popover-foreground)',
                }}
              />
              <Legend
                verticalAlign="bottom"
                formatter={(value: string) => (
                  <span className="text-sm text_secondary">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        {/* Summary list */}
        <div className="mt-4 space-y-2">
          {chartData.map((item) => (
            <div key={item.name} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text_secondary">{item.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-medium">{item.value} CV</span>
                <span className="text_tertiary text-xs w-12 text-right">{item.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
