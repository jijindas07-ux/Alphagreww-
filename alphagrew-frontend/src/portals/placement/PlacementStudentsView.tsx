import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  GraduationCap,
  Award,
  CheckCircle2,
  AlertCircle,
  Mail,
  Phone,
  Briefcase,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import {
  Button,
  Badge,
  SearchInput,
  DataTable,
  SlideOverDrawer,
  Skeleton,
  EmptyState,
  type Column,
} from '@/design-system';
import { useToast } from '@/design-system/components/feedback/Toast';
import { mockPlacementService } from '@/services/mock/mockPlacementService';
import type {
  PlacementStudentRecord,
  StudentPlacementStatus,
} from '@/types/placement.types';

const statusBadgeVariant: Record<
  StudentPlacementStatus,
  'emerald' | 'sky' | 'neutral' | 'rose'
> = {
  placed: 'emerald',
  eligible: 'sky',
  opted_out: 'neutral',
  ineligible: 'rose',
};

export const PlacementStudentsView: React.FC = () => {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [batchFilter, setBatchFilter] = useState('ALL');
  const [minCgpaFilter, setMinCgpaFilter] = useState<string>('0');
  const [statusFilter, setStatusFilter] = useState<'ALL' | StudentPlacementStatus>('ALL');
  const [selectedStudent, setSelectedStudent] = useState<PlacementStudentRecord | null>(null);

  const { data: students = [], isLoading } = useQuery({
    queryKey: ['placement', 'students'],
    queryFn: () => mockPlacementService.getStudents(),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: StudentPlacementStatus }) =>
      mockPlacementService.updateStudentPlacementStatus(id, status),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['placement', 'students'] });
      setSelectedStudent(updated);
      addToast({
        title: 'Placement Status Updated',
        description: `${updated.name} marked as ${updated.placementStatus.replace('_', ' ')}.`,
        type: 'success',
      });
    },
  });

  const minCgpa = Number(minCgpaFilter) || 0;

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.skills.some((sk) => sk.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesDept = deptFilter === 'ALL' || s.departmentCode === deptFilter;
    const matchesBatch = batchFilter === 'ALL' || s.batch === batchFilter;
    const matchesCgpa = s.cgpa >= minCgpa;
    const matchesStatus = statusFilter === 'ALL' || s.placementStatus === statusFilter;
    return matchesSearch && matchesDept && matchesBatch && matchesCgpa && matchesStatus;
  });

  const eligibleCount = students.filter(
    (s) => s.placementStatus === 'eligible' || s.placementStatus === 'placed'
  ).length;
  const placedCount = students.filter((s) => s.placementStatus === 'placed').length;
  const ineligibleCount = students.filter((s) => s.placementStatus === 'ineligible').length;

  const columns: Column<PlacementStudentRecord>[] = [
    {
      key: 'name',
      header: 'Student',
      render: (stu) => (
        <div>
          <span className="font-semibold text-slate-900 dark:text-zinc-100 block">
            {stu.name}
          </span>
          <span className="font-mono text-[11px] text-slate-400 dark:text-zinc-500">
            {stu.registrationNumber} · {stu.email}
          </span>
        </div>
      ),
    },
    {
      key: 'departmentCode',
      header: 'Dept & Batch',
      render: (stu) => (
        <div className="flex items-center gap-2">
          <Badge variant="indigo" size="sm">
            {stu.departmentCode}
          </Badge>
          <span className="font-mono text-xs text-slate-600 dark:text-zinc-400">
            {stu.batch}
          </span>
        </div>
      ),
    },
    {
      key: 'cgpa',
      header: 'CGPA / Backlogs',
      render: (stu) => (
        <div>
          <span className="font-mono font-bold text-slate-900 dark:text-zinc-100">
            {stu.cgpa.toFixed(2)}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-zinc-400 ml-2">
            ({stu.activeBacklogs} backlogs)
          </span>
        </div>
      ),
    },
    {
      key: 'placementStatus',
      header: 'Status',
      render: (stu) => (
        <Badge
          variant={statusBadgeVariant[stu.placementStatus]}
          size="sm"
          className="capitalize"
        >
          {stu.placementStatus.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      key: 'offer',
      header: 'Offer Details',
      render: (stu) =>
        stu.placedCompany ? (
          <div>
            <span className="font-semibold text-emerald-700 dark:text-emerald-400 block">
              {stu.placedCompany}
            </span>
            <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
              {stu.packageOffered}
            </span>
          </div>
        ) : (
          <span className="text-slate-400 dark:text-zinc-500">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Placement Student Directory"
        subtitle="Filter students by department, batch, CGPA threshold, and current placement eligibility."
        badge={<Badge variant="indigo" size="md">{students.length} Tracked Candidates</Badge>}
      />

      {/* Quick KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Registered"
          value={students.length}
          secondaryText="Active candidate profiles"
          icon={<GraduationCap className="w-5 h-5" />}
        />
        <StatCard
          label="Eligible Pool"
          value={eligibleCount}
          secondaryText="Qualified for campus drives"
          icon={<CheckCircle2 className="w-5 h-5" />}
          iconColor="text-sky-600 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-400"
        />
        <StatCard
          label="Placed Students"
          value={placedCount}
          secondaryText="Holding confirmed offers"
          icon={<Award className="w-5 h-5" />}
          iconColor="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400"
        />
        <StatCard
          label="Ineligible / Backlogs"
          value={ineligibleCount}
          secondaryText="Blocked due to academic rules"
          icon={<AlertCircle className="w-5 h-5" />}
          iconColor="text-rose-600 bg-rose-50 dark:bg-rose-950/50 dark:text-rose-400"
        />
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="w-full lg:w-80">
          <SearchInput
            placeholder="Search name, reg no, skill..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClear={() => setSearchTerm('')}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-slate-800 dark:text-zinc-200"
          >
            <option value="ALL">All Departments</option>
            <option value="CSE">CSE</option>
            <option value="IT">IT</option>
            <option value="ECE">ECE</option>
            <option value="MECH">MECH</option>
          </select>

          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-slate-800 dark:text-zinc-200"
          >
            <option value="ALL">All Batches</option>
            <option value="2022-2026">2022-2026</option>
            <option value="2023-2027">2023-2027</option>
          </select>

          <select
            value={minCgpaFilter}
            onChange={(e) => setMinCgpaFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-slate-800 dark:text-zinc-200"
          >
            <option value="0">Any CGPA</option>
            <option value="6.5">CGPA ≥ 6.5</option>
            <option value="7.0">CGPA ≥ 7.0</option>
            <option value="7.5">CGPA ≥ 7.5</option>
            <option value="8.0">CGPA ≥ 8.0</option>
            <option value="8.5">CGPA ≥ 8.5</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | StudentPlacementStatus)}
            className="h-9 px-3 rounded-lg border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-slate-800 dark:text-zinc-200"
          >
            <option value="ALL">All Statuses</option>
            <option value="eligible">Eligible</option>
            <option value="placed">Placed</option>
            <option value="opted_out">Opted Out</option>
            <option value="ineligible">Ineligible</option>
          </select>
        </div>
      </div>

      {/* Students Table */}
      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-xl" />
      ) : filteredStudents.length === 0 ? (
        <EmptyState
          title="No Matching Students"
          description="Adjust your department, batch, CGPA, or placement status filters."
          action={{
            label: 'Reset Filters',
            onClick: () => {
              setSearchTerm('');
              setDeptFilter('ALL');
              setBatchFilter('ALL');
              setMinCgpaFilter('0');
              setStatusFilter('ALL');
            },
          }}
        />
      ) : (
        <DataTable
          data={filteredStudents}
          columns={columns}
          keyExtractor={(item) => item.id}
          onRowClick={(student) => setSelectedStudent(student)}
        />
      )}

      {/* Student Detail Drawer */}
      <SlideOverDrawer
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent?.name}
        description={
          selectedStudent
            ? `${selectedStudent.registrationNumber} · ${selectedStudent.departmentCode} · Batch ${selectedStudent.batch}`
            : ''
        }
        footer={
          <Button size="sm" variant="secondary" onClick={() => setSelectedStudent(null)}>
            Close
          </Button>
        }
      >
        {selectedStudent && (
          <div className="space-y-5 text-xs">
            <div className="flex items-center justify-between gap-3">
              <Badge
                variant={statusBadgeVariant[selectedStudent.placementStatus]}
                className="capitalize"
              >
                {selectedStudent.placementStatus.replace('_', ' ')}
              </Badge>

              <select
                value={selectedStudent.placementStatus}
                onChange={(e) =>
                  statusMutation.mutate({
                    id: selectedStudent.id,
                    status: e.target.value as StudentPlacementStatus,
                  })
                }
                className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-slate-800 dark:text-zinc-200"
              >
                <option value="eligible">Eligible</option>
                <option value="placed">Placed</option>
                <option value="opted_out">Opted Out</option>
                <option value="ineligible">Ineligible</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-100 dark:border-zinc-800">
              <div>
                <span className="text-[10px] uppercase text-slate-400 block">CGPA</span>
                <span className="text-base font-bold font-mono text-slate-900 dark:text-zinc-100">
                  {selectedStudent.cgpa.toFixed(2)}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-slate-400 block">Backlogs</span>
                <span className="text-base font-bold font-mono text-slate-900 dark:text-zinc-100">
                  {selectedStudent.activeBacklogs}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-slate-400 block">Semester</span>
                <span className="text-base font-bold font-mono text-slate-900 dark:text-zinc-100">
                  Sem {selectedStudent.semester}
                </span>
              </div>
            </div>

            {selectedStudent.placedCompany && (
              <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/50 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-emerald-300">
                  <Briefcase className="w-3.5 h-3.5" />
                  Confirmed Offer: {selectedStudent.placedCompany}
                </div>
                <p className="text-emerald-700 dark:text-emerald-400">
                  {selectedStudent.placedRole} · {selectedStudent.packageOffered}
                </p>
              </div>
            )}

            <div className="space-y-2 p-4 rounded-xl border border-slate-200/80 dark:border-zinc-800">
              <h4 className="font-semibold text-slate-900 dark:text-zinc-100">Contact</h4>
              <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-400">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{selectedStudent.email}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-400">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>{selectedStudent.phone}</span>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-slate-900 dark:text-zinc-100 mb-2">
                Technical Skills
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedStudent.skills.map((skill) => (
                  <Badge key={skill} variant="neutral" size="sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}
      </SlideOverDrawer>
    </div>
  );
};
