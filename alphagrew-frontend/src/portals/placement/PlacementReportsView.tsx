import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Award,
  TrendingUp,
  Briefcase,
  Building2,
  Download,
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
  DataTable,
  Skeleton,
  type Column,
} from '@/design-system';
import { useToast } from '@/design-system/components/feedback/Toast';
import { mockPlacementService } from '@/services/mock/mockPlacementService';
import type {
  CompanyRecruitmentStat,
  PlacementDepartmentStat,
} from '@/types/placement.types';

export const PlacementReportsView: React.FC = () => {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<'departments' | 'companies' | 'packages'>('departments');

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['placement', 'analytics'],
    queryFn: () => mockPlacementService.getAnalytics(),
  });

  const handleExportCsv = () => {
    if (!analytics) return;
    const rows = [
      ['Department', 'Eligible', 'Placed', 'Placement Rate (%)', 'Average CTC (LPA)', 'Highest CTC (LPA)'],
      ...analytics.departmentStats.map((d) => [
        d.departmentName,
        String(d.totalEligible),
        String(d.placedCount),
        String(d.placementRate),
        String(d.averagePackage),
        String(d.highestPackage),
      ]),
    ];
    const csvContent = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'alphagrew-placement-report-2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    addToast({
      title: 'Placement Report Downloaded',
      description: 'Department and package metrics exported as CSV.',
      type: 'success',
    });
  };

  const deptColumns: Column<PlacementDepartmentStat>[] = [
    {
      key: 'departmentName',
      header: 'Department',
      render: (d) => (
        <div className="flex items-center gap-2">
          <Badge variant="indigo" size="sm" className="font-mono">
            {d.departmentCode}
          </Badge>
          <span className="font-semibold text-slate-900 dark:text-zinc-100">
            {d.departmentName}
          </span>
        </div>
      ),
    },
    {
      key: 'totalEligible',
      header: 'Eligible Pool',
      align: 'right',
      render: (d) => <span className="font-mono">{d.totalEligible}</span>,
    },
    {
      key: 'placedCount',
      header: 'Placed',
      align: 'right',
      render: (d) => (
        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
          {d.placedCount}
        </span>
      ),
    },
    {
      key: 'placementRate',
      header: 'Placement %',
      render: (d) => (
        <div className="flex items-center gap-2 min-w-[130px]">
          <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full"
              style={{ width: `${d.placementRate}%` }}
            />
          </div>
          <span className="font-mono text-xs font-bold">{d.placementRate}%</span>
        </div>
      ),
    },
    {
      key: 'averagePackage',
      header: 'Avg CTC',
      align: 'right',
      render: (d) => <span className="font-mono">{d.averagePackage} LPA</span>,
    },
    {
      key: 'highestPackage',
      header: 'Highest CTC',
      align: 'right',
      render: (d) => (
        <span className="font-mono font-bold text-purple-600 dark:text-purple-400">
          {d.highestPackage} LPA
        </span>
      ),
    },
  ];

  const companyColumns: Column<CompanyRecruitmentStat>[] = [
    {
      key: 'companyName',
      header: 'Company',
      render: (c) => (
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-900 dark:text-zinc-100">
            {c.companyName}
          </span>
          <Badge variant="neutral" size="sm">
            {c.tier}
          </Badge>
        </div>
      ),
    },
    {
      key: 'drivesCount',
      header: 'Drives',
      align: 'right',
      render: (c) => <span className="font-mono">{c.drivesCount}</span>,
    },
    {
      key: 'applicants',
      header: 'Applicants',
      align: 'right',
      render: (c) => <span className="font-mono">{c.applicants}</span>,
    },
    {
      key: 'offersMade',
      header: 'Total Hires',
      align: 'right',
      render: (c) => (
        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
          {c.offersMade}
        </span>
      ),
    },
    {
      key: 'averagePackageLpa',
      header: 'Avg CTC',
      align: 'right',
      render: (c) => <span className="font-mono">{c.averagePackageLpa} LPA</span>,
    },
    {
      key: 'highestPackageLpa',
      header: 'Peak CTC',
      align: 'right',
      render: (c) => (
        <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
          {c.highestPackageLpa} LPA
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Placement Analytics & Reports"
        subtitle="Department-wise placement percentages, company recruitment summaries, and CTC distribution metrics."
        badge={<Badge variant="indigo" size="md">Academic Cycle 2025–2026</Badge>}
        actions={
          <Button
            size="sm"
            variant="secondary"
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={handleExportCsv}
            disabled={!analytics}
          >
            Export CSV Report
          </Button>
        }
      />

      {/* Top KPI Grid */}
      {isLoading || !analytics ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Overall Placement Rate"
            value={`${analytics.placementRate}%`}
            delta={{
              value: 4.2,
              trend: 'up',
              label: `${analytics.totalPlaced} / ${analytics.totalEligible} placed`,
            }}
            icon={<Award className="w-5 h-5" />}
            iconColor="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400"
          />
          <StatCard
            label="Average Package (CTC)"
            value={`${analytics.averagePackageLpa} LPA`}
            secondaryText={`Median CTC: ${analytics.medianPackageLpa} LPA`}
            icon={<TrendingUp className="w-5 h-5" />}
          />
          <StatCard
            label="Highest Package Offered"
            value={`${analytics.highestPackageLpa} LPA`}
            secondaryText="Super Dream campus offer"
            icon={<Briefcase className="w-5 h-5" />}
            iconColor="text-purple-600 bg-purple-50 dark:bg-purple-950/50 dark:text-purple-400"
          />
          <StatCard
            label="Active Recruiting Partners"
            value={`${analytics.activeCompaniesCount} Companies`}
            secondaryText={`${analytics.totalOffers.toLocaleString()} total offers`}
            icon={<Building2 className="w-5 h-5" />}
            iconColor="text-sky-600 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-400"
          />
        </div>
      )}

      {/* Report Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200/80 dark:border-zinc-800 pb-3">
        {(
          [
            { id: 'departments', label: 'Department-Wise Statistics' },
            { id: 'companies', label: 'Company-Wise Recruitment' },
            { id: 'packages', label: 'Package Distribution & Trends' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading || !analytics ? (
        <Skeleton className="h-72 w-full rounded-xl" />
      ) : activeTab === 'departments' ? (
        <DataTable
          data={analytics.departmentStats}
          columns={deptColumns}
          keyExtractor={(item) => item.departmentCode}
        />
      ) : activeTab === 'companies' ? (
        <DataTable
          data={analytics.companyStats}
          columns={companyColumns}
          keyExtractor={(item) => item.companyId}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Package Brackets */}
          <Card>
            <CardHeader>
              <CardTitle>Compensation Band Distribution</CardTitle>
              <CardDescription>
                Breakdown of placed students across annual CTC brackets.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {analytics.packageDistribution.map((bucket) => (
                <div key={bucket.range} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-zinc-200">
                      {bucket.range}
                    </span>
                    <span className="font-mono text-slate-600 dark:text-zinc-400">
                      {bucket.count} offers ({bucket.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500 transition-all"
                      style={{ width: `${bucket.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Monthly Hiring Velocity */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Hiring Summary</CardTitle>
              <CardDescription>
                Drives completed and offers extended during the current cycle.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {analytics.monthlyTrends.map((m) => (
                <div
                  key={m.month}
                  className="p-3 rounded-xl border border-slate-100 dark:border-zinc-800 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 block">
                      {m.month} 2026
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                      {m.drives} campus drives completed
                    </span>
                  </div>
                  <Badge variant="emerald" size="sm" className="font-mono">
                    {m.offers} Offers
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
