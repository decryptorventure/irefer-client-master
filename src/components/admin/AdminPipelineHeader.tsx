import { cn } from '@frontend-team/ui-kit';
import { ReferralStatus } from '@/types';
import type { AdminReferral } from '@/types';

interface AdminPipelineStage {
  label: string;
  statuses: ReferralStatus[];
  color: string;
  bgColor: string;
}

const PIPELINE_STAGES: AdminPipelineStage[] = [
  { label: 'Mới gửi', statuses: ['submitted'], color: 'text-slate-600 dark:text-slate-400', bgColor: 'bg-slate-100 dark:bg-slate-800' },
  { label: 'Sơ loại CV', statuses: ['screening'], color: 'text-blue-600 dark:text-blue-400', bgColor: 'bg-blue-50 dark:bg-blue-950' },
  { label: 'Phỏng vấn', statuses: ['interview_1', 'interview_2'], color: 'text-indigo-600 dark:text-indigo-400', bgColor: 'bg-indigo-50 dark:bg-indigo-950' },
  { label: 'Offer', statuses: ['offer_sent'], color: 'text-amber-600 dark:text-amber-400', bgColor: 'bg-amber-50 dark:bg-amber-950' },
  { label: 'Onboard', statuses: ['onboarded'], color: 'text-emerald-600 dark:text-emerald-400', bgColor: 'bg-emerald-50 dark:bg-emerald-950' },
  { label: 'Từ chối', statuses: ['rejected'], color: 'text-red-600 dark:text-red-400', bgColor: 'bg-red-50 dark:bg-red-950' },
];

interface AdminPipelineHeaderProps {
  referrals: AdminReferral[];
  activeStage: number | null;
  onStageClick: (stage: number | null) => void;
}

export function AdminPipelineHeader({ referrals, activeStage, onStageClick }: AdminPipelineHeaderProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {/* All button */}
      <button
        onClick={() => onStageClick(null)}
        className={cn(
          'flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all border',
          activeStage === null
            ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
            : 'bg_canvas_primary text_secondary border_secondary hover:border-indigo-300'
        )}
      >
        <span>Tất cả</span>
        <span
          className={cn(
            'text-xs font-bold px-2 py-0.5 rounded-full',
            activeStage === null ? 'bg-white/20 text-white' : 'bg-muted text_secondary'
          )}
        >
          {referrals.length}
        </span>
      </button>

      {PIPELINE_STAGES.map((stage, idx) => {
        const count = referrals.filter((r) => stage.statuses.includes(r.status)).length;
        const isActive = activeStage === idx;
        return (
          <button
            key={stage.label}
            onClick={() => onStageClick(isActive ? null : idx)}
            className={cn(
              'flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all border',
              isActive
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                : cn('bg_canvas_primary border_secondary hover:border-indigo-300', stage.color)
            )}
          >
            <span>{stage.label}</span>
            <span
              className={cn(
                'text-xs font-bold px-2 py-0.5 rounded-full min-w-[1.5rem] text-center',
                isActive ? 'bg-white/20 text-white' : stage.bgColor
              )}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export { PIPELINE_STAGES };
export type { AdminPipelineStage };
