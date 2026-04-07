import { useAdminAnalytics } from '@/hooks/use-admin';
import { useAuthStore } from '@/store/auth-store';
import { AdminStatsCards } from '@/components/admin/AdminStatsCards';
import { SourceDistributionChart } from '@/components/admin/SourceDistributionChart';
import { MonthlyTrendChart } from '@/components/admin/MonthlyTrendChart';
import { BudgetForecastTable } from '@/components/admin/BudgetForecastTable';
import { ShieldCheck, CalendarDays } from 'lucide-react';

export function AdminDashboard() {
  const { data: analytics, isLoading } = useAdminAnalytics();
  const user = useAuthStore((s) => s.user);
  const displayName = user?.name ?? 'TA Admin';

  const today = new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 bg-muted rounded-xl" />
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-muted rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting header */}
      <div className="relative rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 p-5 md:p-6 overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute -left-4 -bottom-4 w-20 h-20 bg-white/10 rounded-full blur-xl" />
        <div className="absolute right-6 top-6 opacity-10">
          <ShieldCheck className="h-24 w-24 text-white" />
        </div>

        <div className="relative z-10 space-y-1">
          <h1 className="text-2xl font-bold text-white">
            Chào {displayName}! 👋
          </h1>
          <p className="text-indigo-100 text-sm md:text-base">
            Bảng điều khiển quản trị tuyển dụng — iRefer Admin
          </p>
          <div className="flex items-center gap-2 text-indigo-200 text-sm mt-2">
            <CalendarDays className="h-4 w-4" />
            <span>{today}</span>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <AdminStatsCards analytics={analytics} />

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <SourceDistributionChart data={analytics?.sourceDistribution} />
        </div>
        <div className="lg:col-span-3">
          <MonthlyTrendChart data={analytics?.monthlyTrends} />
        </div>
      </div>

      {/* Budget forecast */}
      <BudgetForecastTable analytics={analytics} />
    </div>
  );
}
