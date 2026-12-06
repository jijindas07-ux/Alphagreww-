import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  Users,
  Award,
  Clock,
  FileCheck2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import {
  Card,
  Button,
  Badge,
  SearchInput,
  SlideOverDrawer,
  Skeleton,
  EmptyState,
} from '@/design-system';
import { useToast } from '@/design-system/components/feedback/Toast';
import { mockPlacementService } from '@/services/mock/mockPlacementService';
import type {
  ApplicationStatus,
  CandidateApplication,
} from '@/types/placement.types';

const statusBadgeVariant: Record<
  ApplicationStatus,
  'neutral' | 'sky' | 'amber' | 'emerald' | 'rose'
> = {
  applied: 'neutral',
  shortlisted: 'sky',
  in_progress: 'amber',
  selected: 'emerald',
  rejected: 'rose',
};

export const ApplicationsRecruitmentView: React.FC = () => {
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [driveFilter, setDriveFilter] = useState(searchParams.get('drive') || 'ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ApplicationStatus>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApp, setSelectedApp] = useState<CandidateApplication | null>(null);
  const [notesDraft, setNotesDraft] = useState('');

  useEffect(() => {
    const driveParam = searchParams.get('drive');
    if (driveParam) {
      setDriveFilter(driveParam);
    }
  }, [searchParams]);

  const { data: applications = [], isLoading } = useQuery({
    queryKey: ['placement', 'applications'],
    queryFn: () => mockPlacementService.getApplications(),
  });

  const { data: drives = [] } = useQuery({
    queryKey: ['placement', 'drives'],
    queryFn: () => mockPlacementService.getDrives(),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      status,
      currentRound,
      roundIndex,
      notes,
    }: {
      id: string;
      status: ApplicationStatus;
      currentRound?: string;
      roundIndex?: number;
      notes?: string;
    }) => mockPlacementService.updateApplicationStatus(id, status, currentRound, roundIndex, notes),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['placement', 'applications'] });
      queryClient.invalidateQueries({ queryKey: ['placement', 'drives'] });
      queryClient.invalidateQueries({ queryKey: ['placement', 'students'] });
      queryClient.invalidateQueries({ queryKey: ['placement', 'dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['placement', 'analytics'] });
      setSelectedApp(updated);
      addToast({
        title: 'Candidate Status Updated',
        description: `${updated.studentName} is now marked as ${updated.status.replace('_', ' ')} (${updated.currentRound}).`,
        type: updated.status === 'rejected' ? 'warning' : 'success',
      });
    },
  });

  const getDriveRounds = (driveId: string) => {
    const drive = drives.find((d) => d.id === driveId);
    return drive?.rounds || ['Screening', 'Technical Interview', 'HR Discussion'];
  };

  const handleAdvanceRound = (app: CandidateApplication) => {
    const rounds = getDriveRounds(app.driveId);
    const nextIdx = Math.min(app.roundIndex + 1, rounds.length - 1);
    const nextRound = rounds[nextIdx];
    const nextStatus: ApplicationStatus =
      app.status === 'applied' ? 'shortlisted' : 'in_progress';

    updateMutation.mutate({
      id: app.id,
      status: nextStatus,
      currentRound: nextRound,
      roundIndex: nextIdx,
    });
  };

  const openInspect = (app: CandidateApplication) => {
    setSelectedApp(app);
    setNotesDraft(app.notes || '');
  };

  const filteredApps = applications.filter((a) => {
    const matchesDrive = driveFilter === 'ALL' || a.driveId === driveFilter;
    const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
    const matchesSearch =
      a.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.roleTitle.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesDrive && matchesStatus && matchesSearch;
  });

  const shortlistedCount = applications.filter(
    (a) => a.status === 'shortlisted' || a.status === 'in_progress'
  ).length;
  const selectedCount = applications.filter((a) => a.status === 'selected').length;
  const pendingCount = applications.filter((a) => a.status === 'applied').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Applications & Recruitment Rounds"
        subtitle="Review drive applicants, shortlist candidates, manage interview rounds, and record selection offers."
        badge={<Badge variant="indigo" size="md">{applications.length} Applications</Badge>}
      />

      {/* Quick KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Tracked Applications"
          value={applications.length}
          secondaryText="Across active drives"
          icon={<Users className="w-5 h-5" />}
        />
        <StatCard
          label="Awaiting Screening"
          value={pendingCount}
          secondaryText="New candidate submissions"
          icon={<Clock className="w-5 h-5" />}
          iconColor="text-amber-600 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-400"
        />
        <StatCard
          label="Shortlisted / In Rounds"
          value={shortlistedCount}
          secondaryText="Currently interviewing"
          icon={<FileCheck2 className="w-5 h-5" />}
          iconColor="text-sky-600 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-400"
        />
        <StatCard
          label="Final Selections"
          value={selectedCount}
          secondaryText="Offers recorded"
          icon={<Award className="w-5 h-5" />}
          iconColor="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'applied', 'shortlisted', 'in_progress', 'selected', 'rejected'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800'
                }`}
              >
                {st === 'ALL' ? 'All Stages' : st.replace('_', ' ')}
              </button>
            )
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <select
            value={driveFilter}
            onChange={(e) => setDriveFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-slate-800 dark:text-zinc-200"
          >
            <option value="ALL">All Placement Drives</option>
            {drives.map((d) => (
              <option key={d.id} value={d.id}>
                {d.companyName} — {d.roleTitle}
              </option>
            ))}
          </select>

          <div className="w-full sm:w-64">
            <SearchInput
              placeholder="Search student or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClear={() => setSearchTerm('')}
            />
          </div>
        </div>
      </div>

      {/* Applications List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredApps.length === 0 ? (
        <EmptyState
          title="No Candidate Applications"
          description="No applications match the selected drive or stage filter."
          action={{
            label: 'Show All Applications',
            onClick: () => {
              setDriveFilter('ALL');
              setStatusFilter('ALL');
              setSearchTerm('');
            },
          }}
        />
      ) : (
        <div className="space-y-3">
          {filteredApps.map((app) => {
            const rounds = getDriveRounds(app.driveId);
            return (
              <Card
                key={app.id}
                className="p-4 hover:border-slate-300 dark:hover:border-zinc-700 transition-colors"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                        {app.studentName}
                      </span>
                      <span className="font-mono text-xs text-slate-400 dark:text-zinc-500">
                        {app.registrationNumber}
                      </span>
                      <Badge variant="indigo" size="sm">
                        {app.departmentCode} · {app.cgpa.toFixed(2)} CGPA
                      </Badge>
                      <Badge
                        variant={statusBadgeVariant[app.status]}
                        size="sm"
                        className="capitalize"
                      >
                        {app.status.replace('_', ' ')}
                      </Badge>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-zinc-300">
                      <span className="font-semibold">{app.companyName}</span> · {app.roleTitle}
                      {app.packageOffered && (
                        <span className="ml-2 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                          ({app.packageOffered})
                        </span>
                      )}
                    </p>

                    {/* Round Stepper */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {rounds.map((round, idx) => {
                        const isCurrent = idx === app.roundIndex;
                        const isCompleted =
                          app.status === 'selected' || idx < app.roundIndex;
                        return (
                          <span
                            key={round}
                            className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                              isCompleted
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60'
                                : isCurrent
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/60 font-semibold'
                                : 'bg-slate-50 text-slate-400 border-slate-200 dark:bg-zinc-900 dark:text-zinc-500 dark:border-zinc-800'
                            }`}
                          >
                            {idx + 1}. {round}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {app.status === 'applied' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          updateMutation.mutate({
                            id: app.id,
                            status: 'shortlisted',
                          })
                        }
                        isLoading={updateMutation.isPending}
                      >
                        Shortlist
                      </Button>
                    )}

                    {(app.status === 'shortlisted' || app.status === 'in_progress') &&
                      app.roundIndex < rounds.length - 1 && (
                        <Button
                          size="sm"
                          variant="secondary"
                          rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                          onClick={() => handleAdvanceRound(app)}
                          isLoading={updateMutation.isPending}
                        >
                          Next Round
                        </Button>
                      )}

                    {app.status !== 'selected' && app.status !== 'rejected' && (
                      <>
                        <Button
                          size="sm"
                          variant="primary"
                          leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                          onClick={() =>
                            updateMutation.mutate({
                              id: app.id,
                              status: 'selected',
                              currentRound: rounds[rounds.length - 1],
                              roundIndex: rounds.length - 1,
                            })
                          }
                          isLoading={updateMutation.isPending}
                        >
                          Select
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={<XCircle className="w-3.5 h-3.5 text-rose-500" />}
                          onClick={() =>
                            updateMutation.mutate({
                              id: app.id,
                              status: 'rejected',
                            })
                          }
                          isLoading={updateMutation.isPending}
                        >
                          Reject
                        </Button>
                      </>
                    )}

                    <Button size="sm" variant="ghost" onClick={() => openInspect(app)}>
                      Details
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Candidate Recruitment Drawer */}
      <SlideOverDrawer
        isOpen={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={selectedApp ? `${selectedApp.studentName} — Recruitment Evaluation` : ''}
        description={
          selectedApp
            ? `${selectedApp.companyName} · ${selectedApp.roleTitle}`
            : ''
        }
        footer={
          selectedApp && (
            <>
              <Button size="sm" variant="secondary" onClick={() => setSelectedApp(null)}>
                Close
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() =>
                  updateMutation.mutate({
                    id: selectedApp.id,
                    status: selectedApp.status,
                    notes: notesDraft,
                  })
                }
                isLoading={updateMutation.isPending}
              >
                Save Evaluation Notes
              </Button>
            </>
          )
        }
      >
        {selectedApp && (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge
                variant={statusBadgeVariant[selectedApp.status]}
                className="capitalize"
              >
                Stage: {selectedApp.status.replace('_', ' ')}
              </Badge>
              <span className="font-mono text-slate-500 dark:text-zinc-400">
                Applied: {selectedApp.appliedAt}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-100 dark:border-zinc-800">
              <div>
                <span className="text-[10px] uppercase text-slate-400 block">Reg Number</span>
                <span className="font-mono font-bold text-slate-900 dark:text-zinc-100">
                  {selectedApp.registrationNumber}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-slate-400 block">Department</span>
                <span className="font-bold text-slate-900 dark:text-zinc-100">
                  {selectedApp.departmentCode} ({selectedApp.batch})
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-slate-400 block">CGPA</span>
                <span className="font-mono font-bold text-slate-900 dark:text-zinc-100">
                  {selectedApp.cgpa.toFixed(2)}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-slate-400 block">Current Round</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">
                  {selectedApp.currentRound}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-slate-900 dark:text-zinc-100">
                Assign Recruitment Round & Decision
              </h4>
              <div className="space-y-2">
                {getDriveRounds(selectedApp.driveId).map((round, idx) => (
                  <button
                    key={round}
                    type="button"
                    onClick={() =>
                      updateMutation.mutate({
                        id: selectedApp.id,
                        status: idx === 0 && selectedApp.status === 'applied' ? 'shortlisted' : 'in_progress',
                        currentRound: round,
                        roundIndex: idx,
                      })
                    }
                    className={`w-full text-left px-3 py-2 rounded-lg border flex items-center justify-between transition-colors cursor-pointer ${
                      selectedApp.roundIndex === idx
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-800 dark:bg-indigo-950/50 dark:border-indigo-800 dark:text-indigo-200 font-semibold'
                        : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <span>
                      Round {idx + 1}: {round}
                    </span>
                    {selectedApp.roundIndex === idx && (
                      <Badge variant="indigo" size="sm">
                        Current
                      </Badge>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                Panel / TPO Evaluation Remarks
              </label>
              <textarea
                rows={4}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Record interviewer scores, technical feedback, or offer notes..."
                className="w-full p-3 rounded-lg border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button
                size="sm"
                variant="primary"
                leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                onClick={() => {
                  const rounds = getDriveRounds(selectedApp.driveId);
                  updateMutation.mutate({
                    id: selectedApp.id,
                    status: 'selected',
                    currentRound: rounds[rounds.length - 1],
                    roundIndex: rounds.length - 1,
                    notes: notesDraft,
                  });
                }}
              >
                Mark Selected (Offer)
              </Button>
              <Button
                size="sm"
                variant="destructive"
                leftIcon={<XCircle className="w-3.5 h-3.5" />}
                onClick={() =>
                  updateMutation.mutate({
                    id: selectedApp.id,
                    status: 'rejected',
                    notes: notesDraft,
                  })
                }
              >
                Mark Rejected
              </Button>
            </div>
          </div>
        )}
      </SlideOverDrawer>
    </div>
  );
};
