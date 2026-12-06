import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Briefcase,
  Save,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Badge,
  Input,
  Skeleton,
} from '@/design-system';
import { useToast } from '@/design-system/components/feedback/Toast';
import { mockPlacementService } from '@/services/mock/mockPlacementService';

export const PlacementProfileView: React.FC = () => {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<'details' | 'preferences'>('details');

  const { data: profile, isLoading } = useQuery({
    queryKey: ['placement', 'profile'],
    queryFn: () => mockPlacementService.getProfile(),
  });

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone: '',
    designation: '',
    department: '',
    officeLocation: '',
    officeHours: '',
    bio: '',
    specializationsText: '',
  });

  const [prefs, setPrefs] = useState({
    emailOnNewApplication: true,
    emailOnCompanyConfirm: true,
    dailyDriveDigest: true,
    deadlineReminders: true,
  });

  useEffect(() => {
    if (profile) {
      setFormState({
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        designation: profile.designation,
        department: profile.department,
        officeLocation: profile.officeLocation,
        officeHours: profile.officeHours,
        bio: profile.bio,
        specializationsText: profile.specializations.join(', '),
      });
      setPrefs(profile.notificationPreferences);
    }
  }, [profile]);

  const updateMutation = useMutation({
    mutationFn: () =>
      mockPlacementService.updateProfile({
        name: formState.name,
        email: formState.email,
        phone: formState.phone,
        designation: formState.designation,
        department: formState.department,
        officeLocation: formState.officeLocation,
        officeHours: formState.officeHours,
        bio: formState.bio,
        specializations: formState.specializationsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        notificationPreferences: prefs,
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(['placement', 'profile'], updated);
      addToast({
        title: 'Profile Updated',
        description: 'Your Placement Officer details and preferences have been saved.',
        type: 'success',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim()) {
      addToast({
        title: 'Validation Error',
        description: 'Name and official email are required.',
        type: 'error',
      });
      return;
    }
    updateMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Placement Officer Profile"
        subtitle="Manage your Training & Placement Cell credentials, office contact details, and alert preferences."
        badge={<Badge variant="emerald">TPO Cell Lead</Badge>}
      />

      {isLoading || !profile ? (
        <Skeleton className="h-44 w-full rounded-xl" />
      ) : (
        <Card className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-600 dark:bg-indigo-500 text-white font-bold text-2xl flex items-center justify-center shadow-lg shrink-0">
                {profile.name.charAt(0)}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                    {profile.name}
                  </h2>
                  <Badge variant="indigo" size="sm">
                    {profile.designation}
                  </Badge>
                  <span className="font-mono text-xs text-slate-400 dark:text-zinc-500">
                    {profile.employeeId}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1">
                  {profile.department} · {profile.experienceYears} years experience · Joined{' '}
                  {profile.joiningDate}
                </p>
                <div className="flex flex-wrap items-center gap-4 mt-2.5 text-xs text-slate-500 dark:text-zinc-400">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {profile.email}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {profile.phone}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {profile.officeLocation}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-100 dark:border-zinc-800 shrink-0 text-xs">
              <div className="flex items-center gap-1.5 text-slate-400 uppercase tracking-wider text-[10px] font-semibold">
                <Clock className="w-3 h-3" />
                Office Hours
              </div>
              <span className="font-semibold text-slate-800 dark:text-zinc-200 mt-1 block">
                {profile.officeHours}
              </span>
            </div>
          </div>
        </Card>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 dark:border-zinc-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('details')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === 'details'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800'
          }`}
        >
          Profile Details
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('preferences')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === 'preferences'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800'
          }`}
        >
          Notification Settings
        </button>
      </div>

      {!isLoading && profile && activeTab === 'details' && (
        <Card>
          <CardHeader>
            <CardTitle>Edit Placement Officer Information</CardTitle>
            <CardDescription>
              Updates appear on placement circulars, drive invitations, and student support cards.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  value={formState.name}
                  onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
                  required
                />
                <Input
                  label="Official Email"
                  type="email"
                  value={formState.email}
                  onChange={(e) => setFormState((p) => ({ ...p, email: e.target.value }))}
                  required
                />
                <Input
                  label="Phone Number"
                  value={formState.phone}
                  onChange={(e) => setFormState((p) => ({ ...p, phone: e.target.value }))}
                />
                <Input
                  label="Designation"
                  value={formState.designation}
                  onChange={(e) => setFormState((p) => ({ ...p, designation: e.target.value }))}
                />
                <Input
                  label="Cell / Department"
                  value={formState.department}
                  onChange={(e) => setFormState((p) => ({ ...p, department: e.target.value }))}
                />
                <Input
                  label="Office Location"
                  value={formState.officeLocation}
                  onChange={(e) => setFormState((p) => ({ ...p, officeLocation: e.target.value }))}
                />
                <Input
                  label="Office Hours"
                  value={formState.officeHours}
                  onChange={(e) => setFormState((p) => ({ ...p, officeHours: e.target.value }))}
                />
                <Input
                  label="Focus Areas (comma separated)"
                  value={formState.specializationsText}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, specializationsText: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                  Professional Bio
                </label>
                <textarea
                  rows={3}
                  value={formState.bio}
                  onChange={(e) => setFormState((p) => ({ ...p, bio: e.target.value }))}
                  className="w-full p-3 rounded-lg border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  size="sm"
                  variant="primary"
                  leftIcon={<Save className="w-3.5 h-3.5" />}
                  isLoading={updateMutation.isPending}
                >
                  Save Profile
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {!isLoading && profile && activeTab === 'preferences' && (
        <Card>
          <CardHeader>
            <CardTitle>Recruitment Notification Preferences</CardTitle>
            <CardDescription>
              Control automated email and portal notifications for campus drives and candidates.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {(
              [
                {
                  key: 'emailOnNewApplication',
                  title: 'New Drive Application Alerts',
                  desc: 'Receive summaries when batches register for newly opened placement drives.',
                },
                {
                  key: 'emailOnCompanyConfirm',
                  title: 'Corporate Drive Confirmations',
                  desc: 'Get notified immediately when HR contacts confirm interview schedules.',
                },
                {
                  key: 'dailyDriveDigest',
                  title: 'Daily Recruitment Digest',
                  desc: 'Morning summary of active drives, shortlists, and upcoming tests.',
                },
                {
                  key: 'deadlineReminders',
                  title: 'Application Deadline Reminders',
                  desc: '24-hour alerts before a drive registration window closes.',
                },
              ] as const
            ).map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-zinc-800"
              >
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-indigo-500" />
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                    {item.desc}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs[item.key]}
                  onChange={(e) =>
                    setPrefs((prev) => ({ ...prev, [item.key]: e.target.checked }))
                  }
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
              </div>
            ))}

            <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex justify-end">
              <Button
                size="sm"
                variant="primary"
                leftIcon={<Save className="w-3.5 h-3.5" />}
                onClick={() => updateMutation.mutate()}
                isLoading={updateMutation.isPending}
              >
                Save Preferences
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
