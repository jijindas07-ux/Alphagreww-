import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  Plus,
  Pin,
  Trash2,
  Edit3,
  Calendar,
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
import { useAuth } from '@/hooks/useAuth';
import { mockPlacementService } from '@/services/mock/mockPlacementService';
import type {
  PlacementAnnouncement,
  PlacementAnnouncementCategory,
} from '@/types/placement.types';

const priorityBadgeVariant: Record<'normal' | 'high' | 'urgent', 'neutral' | 'amber' | 'rose'> = {
  normal: 'neutral',
  high: 'amber',
  urgent: 'rose',
};

const emptyAnnouncement = {
  title: '',
  content: '',
  category: 'Drive Alert' as PlacementAnnouncementCategory,
  targetAudience: 'All Eligible Students',
  priority: 'normal' as 'normal' | 'high' | 'urgent',
  isPinned: false,
};

export const PlacementAnnouncementsView: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [categoryFilter, setCategoryFilter] = useState<'ALL' | PlacementAnnouncementCategory>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedNotice, setSelectedNotice] = useState<PlacementAnnouncement | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<PlacementAnnouncement | null>(null);
  const [formState, setFormState] = useState(emptyAnnouncement);

  const { data: announcements = [], isLoading } = useQuery({
    queryKey: ['placement', 'announcements'],
    queryFn: () => mockPlacementService.getAnnouncements(),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editingNotice) {
        return mockPlacementService.updateAnnouncement(editingNotice.id, formState);
      }
      return mockPlacementService.createAnnouncement({
        ...formState,
        authorName: user.name,
      });
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['placement', 'announcements'] });
      addToast({
        title: editingNotice ? 'Announcement Updated' : 'Announcement Published',
        description: `Sent to ${saved.targetAudience}.`,
        type: 'success',
      });
      setIsModalOpen(false);
      setEditingNotice(null);
      setFormState(emptyAnnouncement);
      if (selectedNotice && selectedNotice.id === saved.id) {
        setSelectedNotice(saved);
      }
    },
  });

  const togglePinMutation = useMutation({
    mutationFn: (notice: PlacementAnnouncement) =>
      mockPlacementService.updateAnnouncement(notice.id, { isPinned: !notice.isPinned }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['placement', 'announcements'] });
      if (selectedNotice && selectedNotice.id === updated.id) {
        setSelectedNotice(updated);
      }
      addToast({
        title: updated.isPinned ? 'Pinned Notice' : 'Unpinned Notice',
        description: updated.title,
        type: 'info',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => mockPlacementService.deleteAnnouncement(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['placement', 'announcements'] });
      setSelectedNotice(null);
      addToast({
        title: 'Announcement Removed',
        description: 'The placement notice has been deleted.',
        type: 'info',
      });
    },
  });

  const openCreate = () => {
    setEditingNotice(null);
    setFormState(emptyAnnouncement);
    setIsModalOpen(true);
  };

  const openEdit = (notice: PlacementAnnouncement) => {
    setEditingNotice(notice);
    setFormState({
      title: notice.title,
      content: notice.content,
      category: notice.category,
      targetAudience: notice.targetAudience,
      priority: notice.priority,
      isPinned: notice.isPinned,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim() || !formState.content.trim()) {
      addToast({
        title: 'Required Fields Missing',
        description: 'Please provide both a title and announcement body.',
        type: 'error',
      });
      return;
    }
    saveMutation.mutate();
  };

  const filtered = announcements.filter((a) => {
    const matchesCat = categoryFilter === 'ALL' || a.category === categoryFilter;
    const matchesSearch =
      a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.targetAudience.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const pinnedCount = announcements.filter((a) => a.isPinned).length;
  const urgentCount = announcements.filter((a) => a.priority === 'urgent').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Placement Announcements & Circulars"
        subtitle="Broadcast drive alerts, interview shortlists, pre-placement talk schedules, and policy notices."
        badge={<Badge variant="indigo" size="md">{announcements.length} Notices</Badge>}
        actions={
          <Button
            size="sm"
            variant="primary"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={openCreate}
          >
            New Announcement
          </Button>
        }
      />

      {/* Quick KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Published Circulars"
          value={announcements.length}
          secondaryText="Visible across Student & Placement portals"
          icon={<Bell className="w-5 h-5" />}
        />
        <StatCard
          label="Pinned Notices"
          value={pinnedCount}
          secondaryText="Highlighted at top of student feed"
          icon={<Pin className="w-5 h-5" />}
          iconColor="text-sky-600 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-400"
        />
        <StatCard
          label="Urgent Alerts"
          value={urgentCount}
          secondaryText="Immediate candidate action required"
          icon={<Calendar className="w-5 h-5" />}
          iconColor="text-rose-600 bg-rose-50 dark:bg-rose-950/50 dark:text-rose-400"
        />
      </div>

      {/* Category Filter & Search */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-zinc-800 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            ['ALL', 'Drive Alert', 'Shortlist Update', 'Pre-Placement Talk', 'Policy Notice'] as const
          ).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800'
              }`}
            >
              {cat === 'ALL' ? 'All Notices' : cat}
            </button>
          ))}
        </div>

        <div className="w-full lg:w-72">
          <SearchInput
            placeholder="Search announcements..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClear={() => setSearchTerm('')}
          />
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No Announcements Found"
          description="Create a new placement announcement or clear your filters."
          action={{ label: 'New Announcement', onClick: openCreate }}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((notice) => (
            <Card
              key={notice.id}
              className="p-5 hover:border-slate-300 dark:hover:border-zinc-700 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {notice.isPinned && (
                      <Badge variant="indigo" size="sm">
                        <Pin className="w-3 h-3 mr-1 inline" />
                        Pinned
                      </Badge>
                    )}
                    <Badge variant="outline" size="sm">
                      {notice.category}
                    </Badge>
                    <Badge variant={priorityBadgeVariant[notice.priority]} size="sm" className="capitalize">
                      {notice.priority}
                    </Badge>
                    <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500">
                      {notice.publishedAt}
                    </span>
                  </div>

                  <h3
                    onClick={() => setSelectedNotice(notice)}
                    className="text-sm font-bold text-slate-900 dark:text-zinc-100 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                  >
                    {notice.title}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                    {notice.content}
                  </p>

                  <p className="text-[11px] text-slate-500 dark:text-zinc-500">
                    Audience: <strong className="text-slate-700 dark:text-zinc-300">{notice.targetAudience}</strong> · Posted by {notice.authorName}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    size="sm"
                    variant="ghost"
                    title={notice.isPinned ? 'Unpin' : 'Pin'}
                    onClick={() => togglePinMutation.mutate(notice)}
                  >
                    <Pin className={`w-3.5 h-3.5 ${notice.isPinned ? 'text-indigo-600 dark:text-indigo-400' : ''}`} />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => openEdit(notice)}>
                    <Edit3 className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteMutation.mutate(notice.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setSelectedNotice(notice)}>
                    Read
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Detail Drawer */}
      <SlideOverDrawer
        isOpen={Boolean(selectedNotice)}
        onClose={() => setSelectedNotice(null)}
        title={selectedNotice?.title}
        description={
          selectedNotice
            ? `${selectedNotice.category} · Published ${selectedNotice.publishedAt}`
            : ''
        }
        footer={
          selectedNotice && (
            <>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => deleteMutation.mutate(selectedNotice.id)}
              >
                Delete
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  const target = selectedNotice;
                  setSelectedNotice(null);
                  openEdit(target);
                }}
              >
                Edit Notice
              </Button>
            </>
          )
        }
      >
        {selectedNotice && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap gap-2">
              <Badge variant="indigo">{selectedNotice.category}</Badge>
              <Badge variant={priorityBadgeVariant[selectedNotice.priority]} className="capitalize">
                {selectedNotice.priority} priority
              </Badge>
              <Badge variant="neutral">Audience: {selectedNotice.targetAudience}</Badge>
            </div>
            <p className="text-sm text-slate-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
              {selectedNotice.content}
            </p>
            <div className="pt-4 border-t border-slate-100 dark:border-zinc-800 text-slate-500 dark:text-zinc-400">
              Published by {selectedNotice.authorName} on {selectedNotice.publishedAt}
            </div>
          </div>
        )}
      </SlideOverDrawer>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingNotice ? 'Edit Announcement' : 'Publish Placement Announcement'}
        description="Notify eligible students, batches, or shortlisted candidates."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Announcement Title"
            placeholder="e.g. Deloitte Technology Analyst — PPT & Online Test Link"
            value={formState.title}
            onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                Category
              </label>
              <select
                value={formState.category}
                onChange={(e) =>
                  setFormState((p) => ({
                    ...p,
                    category: e.target.value as PlacementAnnouncementCategory,
                  }))
                }
                className="w-full h-9 px-3 rounded-lg border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-slate-900 dark:text-zinc-100"
              >
                <option value="Drive Alert">Drive Alert</option>
                <option value="Shortlist Update">Shortlist Update</option>
                <option value="Pre-Placement Talk">Pre-Placement Talk</option>
                <option value="Policy Notice">Policy Notice</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                Target Audience
              </label>
              <select
                value={formState.targetAudience}
                onChange={(e) => setFormState((p) => ({ ...p, targetAudience: e.target.value }))}
                className="w-full h-9 px-3 rounded-lg border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-slate-900 dark:text-zinc-100"
              >
                <option value="All Eligible Students">All Eligible Students</option>
                <option value="Final Year Batch">Final Year Batch</option>
                <option value="CSE & IT">CSE & IT</option>
                <option value="Shortlisted Candidates">Shortlisted Candidates</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                Priority
              </label>
              <select
                value={formState.priority}
                onChange={(e) =>
                  setFormState((p) => ({
                    ...p,
                    priority: e.target.value as 'normal' | 'high' | 'urgent',
                  }))
                }
                className="w-full h-9 px-3 rounded-lg border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-slate-900 dark:text-zinc-100"
              >
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
              Message Content
            </label>
            <textarea
              rows={4}
              value={formState.content}
              onChange={(e) => setFormState((p) => ({ ...p, content: e.target.value }))}
              placeholder="Write clear date, venue, eligibility, and reporting instructions..."
              className="w-full p-3 rounded-lg border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              required
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={formState.isPinned}
              onChange={(e) => setFormState((p) => ({ ...p, isPinned: e.target.checked }))}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
            />
            <span>Pin announcement to the top of the portal feed</span>
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-zinc-800">
            <Button type="button" variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={saveMutation.isPending}>
              {editingNotice ? 'Update Notice' : 'Publish Notice'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
