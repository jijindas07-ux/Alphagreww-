import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  Plus,
  Globe,
  Mail,
  Phone,
  MapPin,
  Edit3,
  Users,
  Briefcase,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/layout/StatCard';
import {
  Card,
  CardContent,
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
import type {
  CompanyProfile,
  CompanyTier,
  PartnershipStatus,
} from '@/types/placement.types';

const tierBadgeVariant: Record<CompanyTier, 'indigo' | 'sky' | 'emerald' | 'purple'> = {
  'Tier 1': 'indigo',
  'Tier 2': 'sky',
  Core: 'emerald',
  Startup: 'purple',
};

const statusBadgeVariant: Record<PartnershipStatus, 'emerald' | 'amber' | 'neutral'> = {
  Active: 'emerald',
  Onboarding: 'amber',
  Inactive: 'neutral',
};

const emptyForm = {
  name: '',
  industry: '',
  tier: 'Tier 1' as CompanyTier,
  website: '',
  headquarters: '',
  hrName: '',
  hrEmail: '',
  hrPhone: '',
  partnershipStatus: 'Active' as PartnershipStatus,
  description: '',
  averagePackageLpa: 12,
};

export const CompanyManagementView: React.FC = () => {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [tierFilter, setTierFilter] = useState<'ALL' | CompanyTier>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PartnershipStatus>('ALL');
  const [selectedCompany, setSelectedCompany] = useState<CompanyProfile | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<CompanyProfile | null>(null);
  const [formState, setFormState] = useState(emptyForm);

  const { data: companies = [], isLoading } = useQuery({
    queryKey: ['placement', 'companies'],
    queryFn: () => mockPlacementService.getCompanies(),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editingCompany) {
        return mockPlacementService.updateCompany(editingCompany.id, formState);
      }
      return mockPlacementService.createCompany(formState);
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['placement', 'companies'] });
      queryClient.invalidateQueries({ queryKey: ['placement', 'dashboard'] });
      addToast({
        title: editingCompany ? 'Company Updated' : 'Company Added',
        description: `${saved.name} profile has been saved.`,
        type: 'success',
      });
      setIsFormModalOpen(false);
      setEditingCompany(null);
      setFormState(emptyForm);
      if (selectedCompany && selectedCompany.id === saved.id) {
        setSelectedCompany(saved);
      }
    },
  });

  const openCreateModal = () => {
    setEditingCompany(null);
    setFormState(emptyForm);
    setIsFormModalOpen(true);
  };

  const openEditModal = (company: CompanyProfile) => {
    setEditingCompany(company);
    setFormState({
      name: company.name,
      industry: company.industry,
      tier: company.tier,
      website: company.website,
      headquarters: company.headquarters,
      hrName: company.hrName,
      hrEmail: company.hrEmail,
      hrPhone: company.hrPhone,
      partnershipStatus: company.partnershipStatus,
      description: company.description,
      averagePackageLpa: company.averagePackageLpa,
    });
    setIsFormModalOpen(true);
  };

  const filteredCompanies = companies.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.industry.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.hrName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.headquarters.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTier = tierFilter === 'ALL' || c.tier === tierFilter;
    const matchesStatus = statusFilter === 'ALL' || c.partnershipStatus === statusFilter;
    return matchesSearch && matchesTier && matchesStatus;
  });

  const activeCount = companies.filter((c) => c.partnershipStatus === 'Active').length;
  const totalHires = companies.reduce((acc, c) => acc + c.totalHires, 0);
  const tier1Count = companies.filter((c) => c.tier === 'Tier 1').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.hrEmail.trim()) {
      addToast({
        title: 'Missing Required Fields',
        description: 'Company name and HR contact email are required.',
        type: 'error',
      });
      return;
    }
    saveMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Corporate Partner & Company Directory"
        subtitle="Maintain recruiting partner profiles, HR contacts, package tiers, and campus hiring history."
        badge={<Badge variant="indigo" size="md">{companies.length} Partner Companies</Badge>}
        actions={
          <Button
            size="sm"
            variant="primary"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={openCreateModal}
          >
            Add Company
          </Button>
        }
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Active Recruiters"
          value={`${activeCount} / ${companies.length}`}
          secondaryText="Approved for current cycle"
          icon={<Building2 className="w-5 h-5" />}
        />
        <StatCard
          label="Tier-1 Partners"
          value={`${tier1Count} Companies`}
          secondaryText="Dream & Super Dream CTC"
          icon={<Briefcase className="w-5 h-5" />}
          iconColor="text-sky-600 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-400"
        />
        <StatCard
          label="Cumulative Campus Hires"
          value={totalHires.toLocaleString()}
          secondaryText="Across recent recruitment cycles"
          icon={<Users className="w-5 h-5" />}
          iconColor="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400"
        />
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="w-full md:w-80">
          <SearchInput
            placeholder="Search company, industry, HR, city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClear={() => setSearchTerm('')}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value as 'ALL' | CompanyTier)}
            className="h-9 px-3 rounded-lg border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-slate-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="ALL">All Tiers</option>
            <option value="Tier 1">Tier 1</option>
            <option value="Tier 2">Tier 2</option>
            <option value="Core">Core</option>
            <option value="Startup">Startup</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | PartnershipStatus)}
            className="h-9 px-3 rounded-lg border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-slate-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Onboarding">Onboarding</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Companies Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-52 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredCompanies.length === 0 ? (
        <EmptyState
          title="No Companies Found"
          description="Try clearing your search or filters, or register a new recruiting partner."
          action={{ label: 'Add Company', onClick: openCreateModal }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCompanies.map((company) => (
            <Card key={company.id} className="flex flex-col justify-between p-5 hover:border-slate-300 dark:hover:border-zinc-700 transition-colors">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/50 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold text-sm shrink-0">
                      {company.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100 truncate">
                        {company.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                        {company.industry}
                      </p>
                    </div>
                  </div>
                  <Badge variant={statusBadgeVariant[company.partnershipStatus]} size="sm">
                    {company.partnershipStatus}
                  </Badge>
                </div>

                <p className="mt-3 text-xs text-slate-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                  {company.description}
                </p>

                <div className="mt-4 space-y-1.5 text-[11px] text-slate-500 dark:text-zinc-400">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">{company.headquarters}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">
                      {company.hrName} · {company.hrEmail}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant={tierBadgeVariant[company.tier]} size="sm">
                    {company.tier}
                  </Badge>
                  <span className="font-mono text-xs font-semibold text-slate-700 dark:text-zinc-300">
                    {company.averagePackageLpa} LPA avg
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <Button size="sm" variant="ghost" onClick={() => openEditModal(company)}>
                    <Edit3 className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setSelectedCompany(company)}
                  >
                    View
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Company Detail Drawer */}
      <SlideOverDrawer
        isOpen={Boolean(selectedCompany)}
        onClose={() => setSelectedCompany(null)}
        title={selectedCompany?.name}
        description={selectedCompany?.industry}
        footer={
          selectedCompany && (
            <>
              <Button variant="secondary" size="sm" onClick={() => setSelectedCompany(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                onClick={() => {
                  const target = selectedCompany;
                  setSelectedCompany(null);
                  openEditModal(target);
                }}
              >
                Edit Profile
              </Button>
            </>
          )
        }
      >
        {selectedCompany && (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={tierBadgeVariant[selectedCompany.tier]}>{selectedCompany.tier}</Badge>
              <Badge variant={statusBadgeVariant[selectedCompany.partnershipStatus]}>
                {selectedCompany.partnershipStatus}
              </Badge>
            </div>

            <p className="text-slate-600 dark:text-zinc-300 leading-relaxed">
              {selectedCompany.description}
            </p>

            <div className="grid grid-cols-2 gap-3">
              <Card variant="subtle">
                <CardContent className="p-3">
                  <span className="text-[10px] uppercase text-slate-400 block">Total Campus Hires</span>
                  <span className="text-lg font-bold font-mono text-slate-900 dark:text-zinc-100">
                    {selectedCompany.totalHires}
                  </span>
                </CardContent>
              </Card>
              <Card variant="subtle">
                <CardContent className="p-3">
                  <span className="text-[10px] uppercase text-slate-400 block">Average Package</span>
                  <span className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">
                    {selectedCompany.averagePackageLpa} LPA
                  </span>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-2.5 p-4 rounded-xl border border-slate-200/80 dark:border-zinc-800">
              <h4 className="font-semibold text-slate-900 dark:text-zinc-100">
                Corporate & HR Contact Details
              </h4>
              <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-400">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                <span>HR Point of Contact: {selectedCompany.hrName}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-400">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{selectedCompany.hrEmail}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-400">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>{selectedCompany.hrPhone}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-400">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{selectedCompany.headquarters}</span>
              </div>
              {selectedCompany.website && (
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                  <Globe className="w-3.5 h-3.5" />
                  <a
                    href={selectedCompany.website}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline truncate"
                  >
                    {selectedCompany.website}
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
      </SlideOverDrawer>

      {/* Add / Edit Company Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingCompany ? `Edit ${editingCompany.name}` : 'Add Partner Company'}
        description="Register corporate partner information and HR point of contact."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Company Name"
              placeholder="e.g. Atlassian India"
              value={formState.name}
              onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
              required
            />
            <Input
              label="Industry"
              placeholder="e.g. Developer Tools & Cloud"
              value={formState.industry}
              onChange={(e) => setFormState((p) => ({ ...p, industry: e.target.value }))}
            />
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                Recruiter Tier
              </label>
              <select
                value={formState.tier}
                onChange={(e) => setFormState((p) => ({ ...p, tier: e.target.value as CompanyTier }))}
                className="w-full h-9 px-3 rounded-lg border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="Tier 1">Tier 1</option>
                <option value="Tier 2">Tier 2</option>
                <option value="Core">Core</option>
                <option value="Startup">Startup</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                Partnership Status
              </label>
              <select
                value={formState.partnershipStatus}
                onChange={(e) =>
                  setFormState((p) => ({
                    ...p,
                    partnershipStatus: e.target.value as PartnershipStatus,
                  }))
                }
                className="w-full h-9 px-3 rounded-lg border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="Active">Active</option>
                <option value="Onboarding">Onboarding</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <Input
              label="Headquarters"
              placeholder="e.g. Bangalore, Karnataka"
              value={formState.headquarters}
              onChange={(e) => setFormState((p) => ({ ...p, headquarters: e.target.value }))}
            />
            <Input
              label="Average CTC (LPA)"
              type="number"
              step="0.1"
              min="1"
              value={formState.averagePackageLpa}
              onChange={(e) =>
                setFormState((p) => ({
                  ...p,
                  averagePackageLpa: Number(e.target.value) || 0,
                }))
              }
            />
            <Input
              label="HR Contact Name"
              placeholder="e.g. Meenakshi Nair"
              value={formState.hrName}
              onChange={(e) => setFormState((p) => ({ ...p, hrName: e.target.value }))}
            />
            <Input
              label="HR Contact Email"
              type="email"
              placeholder="hr@company.com"
              value={formState.hrEmail}
              onChange={(e) => setFormState((p) => ({ ...p, hrEmail: e.target.value }))}
              required
            />
            <Input
              label="HR Phone"
              placeholder="+91 80 0000 0000"
              value={formState.hrPhone}
              onChange={(e) => setFormState((p) => ({ ...p, hrPhone: e.target.value }))}
            />
            <Input
              label="Careers Website"
              placeholder="https://careers.company.com"
              value={formState.website}
              onChange={(e) => setFormState((p) => ({ ...p, website: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
              Company Overview
            </label>
            <textarea
              rows={3}
              value={formState.description}
              onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))}
              placeholder="Hiring focus, engineering roles, and campus engagement details..."
              className="w-full p-3 rounded-lg border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-zinc-800">
            <Button type="button" variant="secondary" size="sm" onClick={() => setIsFormModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={saveMutation.isPending}>
              {editingCompany ? 'Save Changes' : 'Create Company'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
