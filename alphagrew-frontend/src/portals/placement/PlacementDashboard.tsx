import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Briefcase,
  TrendingUp,
  Users,
  Award,
  Calendar,
  Building2,
  ArrowRight,
  Plus,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Badge,
  Skeleton,
} from '@/design-system';
import { mockPlacementService } from '@/services/mock/mockPlacementService';

const statusBadgeMap: Record<string, 'indigo' | 'emerald' | 'amber' | 'sky' | 'rose' | 'neutral'> = {
  upcoming: 'sky',
  ongoing: 'emerald',
  shortlisting: 'amber',
  completed: 'indigo',
  cancelled: 'rose',
  applied: 'neutral',
  shortlisted: 'sky',
  in_progress: 'amber',
  selected: 'emerald',
  rejected: 'rose',
};

export const PlacementDashboard: React.FC = () => {
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['placement', 'dashboard'],
    queryFn: () => mockPlacementService.getDashboardData(),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Training & Placement Command Center"
        subtitle="Monitor campus recruitment statistics, corporate drive schedules, deadlines, and hiring progress."
        badge={<Badge variant="emerald" size="md">2026 Placement Cycle</Badge>}
        actions={
          <>
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Building2 className="w-3.5 h-3.5" />}
              onClick={() => navigate('/placement/companies')}
            >
              Manage Companies
            </Button>
            <Button
              size="sm"
              variant="primary"
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => navigate('/placement/drives')}
            >
              Manage Drives
            </Button>
          </>
        }
      />

      {/* 1. KPI Summary Cards */}
      {isLoading || !data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Registered Eligible Pool"
            value={data.stats.registeredStudents.toLocaleString()}
            secondaryText={`${data.stats.activeCompaniesCount} active partner companies`}
            icon={<Users className="w-5 h-5" />}
            sparkline={[1420, 1560, 1680, 1750, data.stats.registeredStudents]}
          />
          <StatCard
            label="Placed Students"
            value={data.stats.placedStudents.toLocaleString()}
            delta={{
              value: data.stats.placementRate,
              trend: 'up',
              label: `${data.stats.placementRate}% placed`,
            }}
            icon={<Award className="w-5 h-5" />}
            iconColor="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400"
            sparkline={[1080, 1240, 1390, 1490, data.stats.placedStudents]}
          />
          <StatCard
            label="Active & Upcoming Drives"
            value={`${data.stats.activeDrivesCount} Drives`}
            secondaryText={`${data.stats.totalDrivesCount} total drives this cycle`}
            icon={<Briefcase className="w-5 h-5" />}
            iconColor="text-sky-600 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-400"
          />
          <StatCard
            label="Average Package (CTC)"
            value={`${data.stats.averagePackageLpa} LPA`}
            delta={{
              value: 12.4,
              trend: 'up',
              label: `Highest: ${data.stats.highestPackageLpa} LPA`,
            }}
            icon={<TrendingUp className="w-5 h-5" />}
            iconColor="text-purple-600 bg-purple-50 dark:bg-purple-950/50 dark:text-purple-400"
          />
        </div>
      )}

      {/* 2. Analytics Charts Row */}
      {isLoading || !data ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-7 h-80 w-full rounded-xl" />
          <Skeleton className="lg:col-span-5 h-80 w-full rounded-xl" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Monthly Offers & Drives Bar Chart */}
          <Card className="lg:col-span-7 flex flex-col justify-between">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
              <div>
                <CardTitle>Monthly Recruitment Momentum</CardTitle>
                <CardDescription>
                  Total offers issued and campus drives conducted per month.
                </CardDescription>
              </div>
              <Button
                size="sm"
                variant="ghost"
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                onClick={() => navigate('/placement/reports')}
              >
                Full Reports
              </Button>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="h-56 w-full flex items-end justify-between gap-4 pt-4 pb-2 px-2 border-b border-slate-100 dark:border-zinc-800/80">
                {data.monthlyTrends.map((point) => {
                  const maxOffers = 520;
                  const offersHeight = Math.max(24, Math.round((point.offers / maxOffers) * 168));
                  const drivesHeight = Math.max(16, point.drives * 10);

                  return (
                    <div
                      key={point.month}
                      className="flex-1 flex flex-col items-center gap-2 group h-full justify-end"
                    >
                      <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 font-semibold">
                        {point.offers}
                      </span>
                      <div className="w-full flex items-end justify-center gap-1.5">
                        <div
                          style={{ height: `${drivesHeight}px` }}
                          className="w-1/3 max-w-[26px] bg-sky-100 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 rounded-t-md transition-all"
                          title={`Drives: ${point.drives}`}
                        />
                        <div
                          style={{ height: `${offersHeight}px` }}
                          className="w-1/2 max-w-[34px] bg-indigo-600 dark:bg-indigo-500 rounded-t-md transition-all group-hover:bg-indigo-500"
                          title={`Offers: ${point.offers}`}
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-600 dark:text-zinc-400 font-mono">
                        {point.month}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-indigo-600 dark:bg-indigo-500" />
                    Offers Issued
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-sky-200 dark:bg-sky-800 border border-sky-300 dark:border-sky-700" />
                    Drives Conducted
                  </span>
                </div>
                <span className="font-mono font-semibold text-slate-700 dark:text-zinc-300">
                  Peak: Nov (468 offers)
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Department-wise Placement Rate */}
          <Card className="lg:col-span-5 flex flex-col justify-between">
            <CardHeader className="pb-3">
              <CardTitle>Department Placement Progress</CardTitle>
              <CardDescription>
                Placement percentages and average CTC across engineering departments.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.departmentStats.map((dept) => (
                <div key={dept.departmentCode} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Badge variant="indigo" size="sm" className="font-mono">
                        {dept.departmentCode}
                      </Badge>
                      <span className="font-semibold text-slate-800 dark:text-zinc-200 truncate">
                        {dept.departmentName}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                      {dept.placementRate}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                      style={{ width: `${dept.placementRate}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
                    <span>
                      {dept.placedCount} / {dept.totalEligible} placed
                    </span>
                    <span className="font-mono">
                      Avg {dept.averagePackage} LPA · Max {dept.highestPackage} LPA
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* 3. Lower Section: Upcoming Deadlines & Recent Applications */}
      {data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Drive Deadlines */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle>Upcoming Drive Deadlines</CardTitle>
                <CardDescription>
                  Active recruitment drives requiring registration or shortlisting action.
                </CardDescription>
              </div>
              <Button
                size="sm"
                variant="ghost"
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                onClick={() => navigate('/placement/drives')}
              >
                All Drives
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.upcomingDeadlines.map((drive) => (
                <div
                  key={drive.id}
                  onClick={() => navigate('/placement/drives')}
                  className="p-3 rounded-xl border border-slate-100 dark:border-zinc-800 hover:border-slate-200 dark:hover:border-zinc-700 hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                        {drive.companyName} · {drive.roleTitle}
                      </span>
                      <Badge variant={statusBadgeMap[drive.status] || 'neutral'} size="sm" className="capitalize">
                        {drive.status}
                      </Badge>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-zinc-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Deadline: {drive.deadline}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Drive: {drive.driveDate}
                      </span>
                      <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                        {drive.packageOffered}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono font-bold text-slate-800 dark:text-zinc-200 block">
                      {drive.applicantsCount}
                    </span>
                    <span className="text-[10px] text-slate-400 dark:text-zinc-500">Applicants</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recent Candidate Pipeline Activity */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle>Recent Candidate Activity</CardTitle>
                <CardDescription>
                  Latest applications, shortlists, and final selection updates.
                </CardDescription>
              </div>
              <Button
                size="sm"
                variant="ghost"
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                onClick={() => navigate('/placement/applications')}
              >
                Pipeline
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.recentApplications.map((app) => (
                <div
                  key={app.id}
                  onClick={() => navigate('/placement/applications')}
                  className="p-3 rounded-xl border border-slate-100 dark:border-zinc-800 hover:border-slate-200 dark:hover:border-zinc-700 hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                        {app.studentName}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 dark:text-zinc-500">
                        {app.registrationNumber}
                      </span>
                      <Badge variant="neutral" size="sm">
                        {app.departmentCode}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 truncate">
                      {app.companyName} · {app.roleTitle} — Round: {app.currentRound}
                    </p>
                  </div>

                  <Badge
                    variant={statusBadgeMap[app.status] || 'neutral'}
                    size="sm"
                    className="capitalize shrink-0"
                  >
                    {app.status === 'selected' && <CheckCircle2 className="w-3 h-3 mr-0.5 inline" />}
                    {app.status.replace('_', ' ')}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
