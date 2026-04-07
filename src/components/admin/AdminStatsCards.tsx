import { Card, CardContent } from '@/components/ui/card';
import { Users, FileText, UserCheck, TrendingUp, Flame } from 'lucide-react';
import type { AdminAnalytics } from '@/types';

interface AdminStatsCardsProps {
  analytics: AdminAnalytics | undefined;
}

export function AdminStatsCards({ analytics }: AdminStatsCardsProps) {
  const stats = [
    {
      title: 'Tổng CV tháng này',
      value: analytics?.totalCVsThisMonth ?? 0,
      change: analytics?.cvGrowthRate ?? 0,
      changeLabel: 'so với tháng trước',
      icon: FileText,
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50 dark:bg-blue-950',
    },
    {
      title: 'iKamer hoạt động',
      value: `${analytics?.activePercentage ?? 0}%`,
      subtitle: `${analytics?.activeIKamers ?? 0}/${analytics?.totalIKamers ?? 0} nhân viên`,
      icon: Users,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-950',
    },
    {
      title: 'Onboard tháng này',
      value: analytics?.totalOnboardsThisMonth ?? 0,
      icon: UserCheck,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950',
    },
    {
      title: 'Tổng điểm đã thưởng',
      value: analytics?.totalPointsAwarded ?? 0,
      suffix: 'đ',
      icon: Flame,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-950',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} className="relative overflow-hidden">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text_secondary">{stat.title}</p>
                <div className="flex items-baseline gap-1">
                  <p className="text-3xl font-bold tracking-tight">
                    {stat.value}
                    {stat.suffix && <span className="text-lg">{stat.suffix}</span>}
                  </p>
                </div>
                {stat.subtitle && (
                  <p className="text-xs text_tertiary">{stat.subtitle}</p>
                )}
                {stat.change !== undefined && stat.changeLabel && (
                  <p className="flex items-center gap-1 text-xs">
                    <TrendingUp className="h-3 w-3 text-emerald-500" />
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                      +{stat.change}%
                    </span>
                    <span className="text_tertiary">{stat.changeLabel}</span>
                  </p>
                )}
              </div>
              <div className={`rounded-xl p-2.5 ${stat.bg}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
