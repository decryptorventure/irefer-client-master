import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  Search,
  MoreHorizontal,
  ArrowUpDown,
  Shield,
  ChevronLeft,
  ChevronRight,
  Zap,
  Star,
} from 'lucide-react';
import { useAdminReferrals } from '@/hooks/use-admin';
import { AdminPipelineHeader, PIPELINE_STAGES } from '@/components/admin/AdminPipelineHeader';
import { StatusUpdateDialog } from '@/components/admin/StatusUpdateDialog';
import { OverridePointsDialog } from '@/components/admin/OverridePointsDialog';
import { REFERRAL_STATUS_LABELS, REFERRAL_STATUS_COLORS } from '@/lib/referral-status-utils';
import type { AdminReferral, ReferralSource } from '@/types';
import { REFERRAL_SOURCE_LABELS } from '@/types/admin-types';

const SOURCE_BADGE_COLORS: Record<ReferralSource, string> = {
  linkedin: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  facebook: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  direct: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  website: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  other: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
};

export function CandidateManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStage, setActiveStage] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedReferral, setSelectedReferral] = useState<AdminReferral | null>(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [overrideDialogOpen, setOverrideDialogOpen] = useState(false);
  const itemsPerPage = 10;

  const { data: referralsPage, isLoading } = useAdminReferrals({ search: searchQuery });
  const allReferrals = referralsPage?.data ?? [];

  // Filter by pipeline stage
  const filteredReferrals = useMemo(() => {
    if (activeStage === null) return allReferrals;
    const statuses = PIPELINE_STAGES[activeStage]?.statuses ?? [];
    return allReferrals.filter((r) => statuses.includes(r.status));
  }, [allReferrals, activeStage]);

  const totalPages = Math.ceil(filteredReferrals.length / itemsPerPage) || 1;
  const paginatedReferrals = filteredReferrals.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleStatusUpdate = (referral: AdminReferral) => {
    setSelectedReferral(referral);
    setStatusDialogOpen(true);
  };

  const handleOverride = (referral: AdminReferral) => {
    setSelectedReferral(referral);
    setOverrideDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Quản lý ứng viên</h1>
        <p className="text-muted-foreground mt-1">
          Gộp duyệt, cập nhật trạng thái và quản lý điểm thưởng cho tất cả ứng viên từ iKamers.
        </p>
      </div>

      {/* Pipeline header */}
      <AdminPipelineHeader
        referrals={allReferrals}
        activeStage={activeStage}
        onStageClick={(stage) => {
          setActiveStage(stage);
          setCurrentPage(1);
        }}
      />

      {/* Main table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <CardTitle>Danh sách ứng viên</CardTitle>
              <CardDescription>
                Tất cả {filteredReferrals.length} ứng viên từ {new Set(allReferrals.map(r => r.referrerName)).size} iKamer
              </CardDescription>
            </div>
            <div className="relative w-full sm:w-[300px]">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Tìm ứng viên, vị trí, người GT..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-14 bg-muted rounded animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[180px]">
                        <span className="flex items-center gap-1">
                          Ứng viên <ArrowUpDown className="h-3 w-3" />
                        </span>
                      </TableHead>
                      <TableHead className="min-w-[180px]">Vị trí</TableHead>
                      <TableHead className="min-w-[140px]">Người giới thiệu</TableHead>
                      <TableHead>Nguồn</TableHead>
                      <TableHead>Trạng thái</TableHead>
                      <TableHead className="text-center">Điểm</TableHead>
                      <TableHead className="text-right">Thao tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedReferrals.length > 0 ? (
                      paginatedReferrals.map((referral) => (
                        <TableRow key={referral.id} className={referral.isOverridden ? 'bg-amber-50/50 dark:bg-amber-950/20' : ''}>
                          <TableCell>
                            <div>
                              <div className="font-medium flex items-center gap-2">
                                {referral.candidateName}
                                {referral.isOverridden && (
                                  <span title="Đã override"><Shield className="h-3.5 w-3.5 text-amber-500" /></span>
                                )}
                              </div>
                              <div className="text-xs text-muted-foreground">{referral.candidateEmail}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">{referral.jobTitle}</div>
                            <div className="text-xs text-muted-foreground">{referral.id}</div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm font-medium">{referral.referrerName}</div>
                            <div className="text-xs text-muted-foreground">{referral.referrerDepartment}</div>
                          </TableCell>
                          <TableCell>
                            {referral.referralSource ? (
                              <Badge
                                variant="default"
                                className={SOURCE_BADGE_COLORS[referral.referralSource] + ' text-xs'}
                              >
                                {REFERRAL_SOURCE_LABELS[referral.referralSource]}
                              </Badge>
                            ) : (
                              <span className="text-xs text_tertiary">—</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge variant="default" className={REFERRAL_STATUS_COLORS[referral.status]}>
                              {REFERRAL_STATUS_LABELS[referral.status]}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                              {referral.totalPointsEarned}
                              <Star className="h-3 w-3 fill-current" />
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                render={<Button variant="subtle" size="icon-m" aria-label="Thao tác" />}
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleStatusUpdate(referral)}>
                                  <Zap className="h-4 w-4 mr-2 text-indigo-500" />
                                  Chuyển trạng thái
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => handleOverride(referral)}>
                                  <Shield className="h-4 w-4 mr-2 text-amber-500" />
                                  Override điểm
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="h-40">
                          <div className="flex flex-col items-center justify-center gap-2 py-6">
                            <Search className="h-8 w-8 text-muted-foreground" />
                            <p className="text-muted-foreground font-medium">
                              Không tìm thấy ứng viên nào.
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Thử thay đổi bộ lọc hoặc từ khoá tìm kiếm.
                            </p>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-2 py-4">
                  <div className="text-sm text-muted-foreground">
                    Hiển thị {(currentPage - 1) * itemsPerPage + 1} đến{' '}
                    {Math.min(currentPage * itemsPerPage, filteredReferrals.length)} trong số{' '}
                    {filteredReferrals.length} ứng viên
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="border"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Trước
                    </Button>
                    <div className="text-sm font-medium">
                      Trang {currentPage} / {totalPages}
                    </div>
                    <Button
                      variant="border"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Sau
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      {selectedReferral && (
        <>
          <StatusUpdateDialog
            open={statusDialogOpen}
            onOpenChange={setStatusDialogOpen}
            referral={selectedReferral}
          />
          <OverridePointsDialog
            open={overrideDialogOpen}
            onOpenChange={setOverrideDialogOpen}
            referral={selectedReferral}
          />
        </>
      )}
    </div>
  );
}
