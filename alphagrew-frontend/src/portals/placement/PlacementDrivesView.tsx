import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Briefcase,
  Plus,
  Calendar,
  MapPin,
  Edit3,
  Clock,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import {
  Card,
  Button,
  Badge,
  Input,
  SearchInput,
  Modal,
  SlideOverDrawer,
  Skeleton,
  EmptyState,
} from '@/design-system';
import { useToast } from '@/design-system/components/feedback/Toast';
import { mockPlacementService } from '@/services/mock/mockPlacementService';
import type { DriveStatus, PlacementDriveItem } from '@/types/placement.types';

const statusBadgeVariant: Record<DriveStatus, 'sky' | 'emerald' | 'amber' | 'indigo' | 'rose'> = {
  upcoming: 'sky',
  ongoing: 'emerald',
  shortlisting: 'amber',
  completed: 'indigo',
  cancelled: 'rose',
};

const DEPARTMENTS = ['CSE', 'IT', 'ECE', 'MECH'];
const BATCHES = ['2022-2026', '2023-2027'];

const initialForm = {
  companyId: '',
  roleTitle: '',
  jobType: 'Full-Time' as 'Full-Time' | 'Internship + PPO',
  packageNumeric: 12.0,
  location: '',
  eligibleDepartments: ['CSE', 'IT'],
  eligibleBatches: ['2022-2026'],
  minimumCgpa: 7.0,
  maxBacklogs: 0,
  deadline: '2026-12-30',
  driveDate: '2027-01-10',
  status: 'upcoming' as DriveStatus,
  description: '',
  roundsText: 'Online Assessment, Technical Interview, HR Discussion',
};

export const PlacementDrivesView: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | DriveStatus>('ALL');
  const [selectedDrive, setSelectedDrive] = useState<PlacementDriveItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDrive, setEditingDrive] = useState<PlacementDriveItem | null>(null);
  const [formState, setFormState] = useState(initialForm);

  const { data: drives = [], isLoading } = useQuery({
    queryKey: ['placement', 'drives'],
    queryFn: () => mockPlacementService.getDrives(),
  });

  const { data: companies = [] } = useQuery({
    queryKey: ['placement', 'companies'],
    queryFn: () => mockPlacementService.getCompanies(),
  });

  const saveDriveMutation = useMutation({
    mutationFn: async () => {
      const company = companies.find((c) => c.id === formState.companyId) || companies[0];
      const rounds = formState.roundsText
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean);
      const payload = {
        companyId: company?.id || 'comp-1',
        companyName: company?.name || 'Partner Company',
        roleTitle: formState.roleTitle,
        jobType: formState.jobType,
        packageNumeric: formState.packageNumeric,
        packageOffered: `${formState.packageNumeric} LPA`,
        location: formState.location,
        eligibleDepartments: formState.eligibleDepartments,
        eligibleBatches: formState.eligibleBatches,
        minimumCgpa: formState.minimumCgpa,
        maxBacklogs: formState.maxBacklogs,
        deadline: formState.deadline,
        driveDate: formState.driveDate,
        status: formState.status,
        description: formState.description,
        rounds: rounds.length > 0 ? rounds : ['Assessment', 'Technical Round', 'HR Round'],
      };

      if (editingDrive) {
        return mockPlacementService.updateDrive(editingDrive.id, payload);
      }
      return mockPlacementService.createDrive(payload);
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['placement', 'drives'] });
      queryClient.invalidateQueries({ queryKey: ['placement', 'dashboard'] });
      addToast({
        title: editingDrive ? 'Drive Updated' : 'Placement Drive Published',
        description: `${saved.companyName} — ${saved.roleTitle} (${saved.packageOffered}).`,
        type: 'success',
      });
      setIsModalOpen(false);
      setEditingDrive(null);
      if (selectedDrive && selectedDrive.id === saved.id) {
        setSelectedDrive(saved);
      }
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: DriveStatus }) =>
      mockPlacementService.updateDriveStatus(id, status),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['placement', 'drives'] });
      queryClient.invalidateQueries({ queryKey: ['placement', 'dashboard'] });
      setSelectedDrive(updated);
      addToast({
        title: 'Drive Status Updated',
        description: `${updated.companyName} marked as ${updated.status}.`,
        type: 'info',
      });
    },
  });

  const openCreateModal = () => {
    setEditingDrive(null);
    setFormState({
      ...initialForm,
      companyId: companies[0]?.id || '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (drive: PlacementDriveItem) => {
    setEditingDrive(drive);
    setFormState({
      companyId: drive.companyId,
      roleTitle: drive.roleTitle,
      jobType: drive.jobType,
      packageNumeric: drive.packageNumeric,
      location: drive.location,
      eligibleDepartments: drive.eligibleDepartments,
      eligibleBatches: drive.eligibleBatches,
      minimumCgpa: drive.minimumCgpa,
      maxBacklogs: drive.maxBacklogs,
      deadline: drive.deadline,
      driveDate: drive.driveDate,
      status: drive.status,
      description: drive.description,
      roundsText: drive.rounds.join(', '),
    });
    setIsModalOpen(true);
  };

  const toggleSelection = (list: string[], value: string) =>
    list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.roleTitle.trim() || formState.eligibleDepartments.length === 0) {
      addToast({
        title: 'Validation Error',
        description: 'Role title and at least one eligible department are required.',
        type: 'error',
      });
      return;
    }
    saveDriveMutation.mutate();
  };

  const filteredDrives = drives.filter((d) => {
    const matchesSearch =
      d.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.roleTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeCount = drives.filter(
    (d) => d.status === 'upcoming' || d.status === 'ongoing' || d.status === 'shortlisting'
  ).length;
  const totalApplicants = drives.reduce((a, d) => a + d.applicantsCount, 0);
  const totalSelected = drives.reduce((a, d) => a + d.selectedCount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Placement Drives & Eligibility Criteria"
        subtitle="Create and manage corporate recruitment drives, compensation packages, cutoffs, and deadlines."
        badge={<Badge variant="emerald" size="md">{activeCount} Active Drives</Badge>}
        actions={
          <Button
            size="sm"
            variant="primary"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={openCreateModal}
          >
            Create Placement Drive
          </Button>
        }
      />

      {/* Quick KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Drives Scheduled"
          value={`${drives.length} Drives`}
          secondaryText={`${activeCount} currently active`}
          icon={<Briefcase className="w-5 h-5" />}
        />
        <StatCard
          label="Total Drive Applications"
          value={totalApplicants.toLocaleString()}
          secondaryText="Across open and closed drives"
          icon={<Clock className="w-5 h-5" />}
          iconColor="text-sky-600 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-400"
        />
        <StatCard
          label="Confirmed Offers Recorded"
          value={totalSelected.toLocaleString()}
          secondaryText="Selected from completed & ongoing rounds"
          icon={<CheckCircle2 className="w-5 h-5" />}
          iconColor="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400"
        />
      </div>

      {/* Status Filter Tabs & Search */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-zinc-800 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'upcoming', 'ongoing', 'shortlisting', 'completed', 'cancelled'] as const).map(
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
                {st === 'ALL' ? `All (${drives.length})` : st}
              </button>
            )
          )}
        </div>

        <div className="w-full lg:w-72">
          <SearchInput
            placeholder="Search company, role, location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClear={() => setSearchTerm('')}
          />
        </div>
      </div>

      {/* Drives List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredDrives.length === 0 ? (
        <EmptyState
          title="No Placement Drives Match"
          description="Try selecting a different status filter or create a new campus drive."
          action={{ label: 'Create Drive', onClick: openCreateModal }}
        />
      ) : (
        <div className="space-y-4">
          {filteredDrives.map((drive) => (
            <Card key={drive.id} className="p-5 hover:border-slate-300 dark:hover:border-zinc-700 transition-colors">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                      {drive.companyName} — {drive.roleTitle}
                    </h3>
                    <Badge variant={statusBadgeVariant[drive.status]} size="sm" className="capitalize">
                      {drive.status}
                    </Badge>
                    <Badge variant="outline" size="sm">
                      {drive.jobType}
                    </Badge>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2">
                    {drive.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] text-slate-500 dark:text-zinc-400 pt-1">
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      CTC: {drive.packageOffered}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {drive.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      Deadline: {drive.deadline}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Drive: {drive.driveDate}
                    </span>
                    <span>
                      Min CGPA: <strong className="text-slate-700 dark:text-zinc-300">{drive.minimumCgpa}</strong> · Max Backlogs: <strong className="text-slate-700 dark:text-zinc-300">{drive.maxBacklogs}</strong>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {drive.eligibleDepartments.map((dept) => (
                      <Badge key={dept} variant="neutral" size="sm">
                        {dept}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Counters & Actions */}
                <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100 dark:border-zinc-800">
                  <div className="flex items-center gap-4 text-center">
                    <div>
                      <span className="text-sm font-bold font-mono text-slate-900 dark:text-zinc-100 block">
                        {drive.applicantsCount}
                      </span>
                      <span className="text-[10px] text-slate-400">Applied</span>
                    </div>
                    <div>
                      <span className="text-sm font-bold font-mono text-sky-600 dark:text-sky-400 block">
                        {drive.shortlistedCount}
                      </span>
                      <span className="text-[10px] text-slate-400">Shortlisted</span>
                    </div>
                    <div>
                      <span className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400 block">
                        {drive.selectedCount}
                      </span>
                      <span className="text-[10px] text-slate-400">Selected</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="ghost" onClick={() => openEditModal(drive)}>
                      <Edit3 className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setSelectedDrive(drive)}
                    >
                      Manage
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Drive Detail Drawer */}
      <SlideOverDrawer
        isOpen={Boolean(selectedDrive)}
        onClose={() => setSelectedDrive(null)}
        title={selectedDrive ? `${selectedDrive.companyName} — ${selectedDrive.roleTitle}` : ''}
        description={selectedDrive ? `${selectedDrive.packageOffered} · ${selectedDrive.location}` : ''}
        footer={
          selectedDrive && (
            <>
              <Button size="sm" variant="secondary" onClick={() => openEditModal(selectedDrive)}>
                Edit Drive
              </Button>
              <Button
                size="sm"
                variant="primary"
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                onClick={() => navigate(`/placement/applications?drive=${selectedDrive.id}`)}
              >
                View Candidates
              </Button>
            </>
          )
        }
      >
        {selectedDrive && (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge variant={statusBadgeVariant[selectedDrive.status]} className="capitalize">
                Status: {selectedDrive.status}
              </Badge>

              <select
                value={selectedDrive.status}
                onChange={(e) =>
                  statusMutation.mutate({
                    id: selectedDrive.id,
                    status: e.target.value as DriveStatus,
                  })
                }
                className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-slate-800 dark:text-zinc-200"
              >
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="shortlisting">Shortlisting</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <p className="text-slate-600 dark:text-zinc-300 leading-relaxed">
              {selectedDrive.description}
            </p>

            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-100 dark:border-zinc-800">
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Minimum CGPA</span>
                <span className="font-mono font-bold text-slate-900 dark:text-zinc-100">
                  {selectedDrive.minimumCgpa}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Max Backlogs</span>
                <span className="font-mono font-bold text-slate-900 dark:text-zinc-100">
                  {selectedDrive.maxBacklogs}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Deadline</span>
                <span className="font-mono font-bold text-slate-900 dark:text-zinc-100">
                  {selectedDrive.deadline}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Drive Date</span>
                <span className="font-mono font-bold text-slate-900 dark:text-zinc-100">
                  {selectedDrive.driveDate}
                </span>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-slate-900 dark:text-zinc-100 mb-2">
                Selection Rounds
              </h4>
              <ol className="space-y-2">
                {selectedDrive.rounds.map((round, index) => (
                  <li
                    key={round}
                    className="flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-100 dark:border-zinc-800 bg-white dark:bg-zinc-900/60"
                  >
                    <span className="w-5 h-5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                      {index + 1}
                    </span>
                    <span className="text-slate-700 dark:text-zinc-300 font-medium">{round}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </SlideOverDrawer>

      {/* Create / Edit Drive Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingDrive ? 'Edit Placement Drive' : 'Create Placement Drive'}
        description="Configure job role, compensation, eligibility cutoffs, and recruitment rounds."
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                Partner Company
              </label>
              <select
                value={formState.companyId}
                onChange={(e) => setFormState((p) => ({ ...p, companyId: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-900 dark:text-zinc-100"
              >
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.tier})
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Role Title"
              placeholder="e.g. Software Development Engineer"
              value={formState.roleTitle}
              onChange={(e) => setFormState((p) => ({ ...p, roleTitle: e.target.value }))}
              required
            />

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                Employment Type
              </label>
              <select
                value={formState.jobType}
                onChange={(e) =>
                  setFormState((p) => ({
                    ...p,
                    jobType: e.target.value as 'Full-Time' | 'Internship + PPO',
                  }))
                }
                className="w-full h-9 px-3 rounded-lg border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-900 dark:text-zinc-100"
              >
                <option value="Full-Time">Full-Time</option>
                <option value="Internship + PPO">Internship + PPO</option>
              </select>
            </div>

            <Input
              label="Package CTC (LPA)"
              type="number"
              step="0.5"
              min="1"
              value={formState.packageNumeric}
              onChange={(e) =>
                setFormState((p) => ({ ...p, packageNumeric: Number(e.target.value) || 0 }))
              }
            />

            <Input
              label="Work Location"
              placeholder="e.g. Bangalore / Hybrid"
              value={formState.location}
              onChange={(e) => setFormState((p) => ({ ...p, location: e.target.value }))}
            />

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                Drive Status
              </label>
              <select
                value={formState.status}
                onChange={(e) => setFormState((p) => ({ ...p, status: e.target.value as DriveStatus }))}
                className="w-full h-9 px-3 rounded-lg border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-900 dark:text-zinc-100"
              >
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="shortlisting">Shortlisting</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <Input
              label="Minimum CGPA"
              type="number"
              step="0.1"
              min="0"
              max="10"
              value={formState.minimumCgpa}
              onChange={(e) =>
                setFormState((p) => ({ ...p, minimumCgpa: Number(e.target.value) || 0 }))
              }
            />

            <Input
              label="Max Active Backlogs"
              type="number"
              min="0"
              max="10"
              value={formState.maxBacklogs}
              onChange={(e) =>
                setFormState((p) => ({ ...p, maxBacklogs: Number(e.target.value) || 0 }))
              }
            />

            <Input
              label="Application Deadline"
              type="date"
              value={formState.deadline}
              onChange={(e) => setFormState((p) => ({ ...p, deadline: e.target.value }))}
            />

            <Input
              label="Drive Date"
              type="date"
              value={formState.driveDate}
              onChange={(e) => setFormState((p) => ({ ...p, driveDate: e.target.value }))}
            />
          </div>

          {/* Departments & Batches */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                Eligible Departments
              </span>
              <div className="flex flex-wrap gap-2">
                {DEPARTMENTS.map((dept) => {
                  const selected = formState.eligibleDepartments.includes(dept);
                  return (
                    <button
                      key={dept}
                      type="button"
                      onClick={() =>
                        setFormState((p) => ({
                          ...p,
                          eligibleDepartments: toggleSelection(p.eligibleDepartments, dept),
                        }))
                      }
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-700'
                      }`}
                    >
                      {dept}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                Eligible Batches
              </span>
              <div className="flex flex-wrap gap-2">
                {BATCHES.map((batch) => {
                  const selected = formState.eligibleBatches.includes(batch);
                  return (
                    <button
                      key={batch}
                      type="button"
                      onClick={() =>
                        setFormState((p) => ({
                          ...p,
                          eligibleBatches: toggleSelection(p.eligibleBatches, batch),
                        }))
                      }
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-700'
                      }`}
                    >
                      {batch}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <Input
            label="Recruitment Rounds (comma separated)"
            value={formState.roundsText}
            onChange={(e) => setFormState((p) => ({ ...p, roundsText: e.target.value }))}
          />

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
              Job Description & Instructions
            </label>
            <textarea
              rows={3}
              value={formState.description}
              onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))}
              placeholder="Role responsibilities, skills required, and reporting instructions..."
              className="w-full p-3 rounded-lg border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-zinc-800">
            <Button type="button" variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={saveDriveMutation.isPending}>
              {editingDrive ? 'Save Changes' : 'Publish Drive'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
