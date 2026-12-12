import React, { useEffect, useState } from 'react';
import { Calendar, Edit2, Image as ImageIcon, Plus, Save, Trash2 } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { AnnouncementBarConfig, BannerCampaign, CampaignStatus } from '../types/admin';
import {
  AccessDeniedPanel,
  AdminCard,
  AdminPageHeader,
  ConfirmDialog,
  StatusBadge,
} from '../components/AdminUI';
import { MediaPickerModal } from '../components/MediaPickerModal';
import { AnnouncementBannerEditor } from '../components/AnnouncementBannerEditor';
import { resolveAnnouncementBarConfig } from '../utils/announcementUtils';

export const AdminBannersPage: React.FC = () => {
  const { state, saveBanner, deleteBanner, publishAnnouncementBar } = useCms();
  const { currentUser, can } = useAdminAuth();

  const publishedAnnSection = state.homepagePublished.find((s) => s.type === 'announcement_bar');
  const [announcementDraft, setAnnouncementDraft] = useState<AnnouncementBarConfig>(() =>
    resolveAnnouncementBarConfig(publishedAnnSection),
  );
  const [editing, setEditing] = useState<BannerCampaign | null>(null);
  const [pickerTarget, setPickerTarget] = useState<'desktopImage' | 'mobileImage' | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BannerCampaign | null>(null);

  useEffect(() => {
    setAnnouncementDraft(resolveAnnouncementBarConfig(publishedAnnSection));
  }, [publishedAnnSection]);

  if (!can('banners:manage')) {
    return <AccessDeniedPanel requiredRole="Content Manager / Admin" />;
  }

  const startNew = () => {
    setEditing({
      id: `cmp-${Date.now()}`,
      title: '',
      subtitle: '',
      desktopImage: '/images/hero-model.jpg',
      mobileImage: '/images/campaign-banner.jpg',
      ctaLabel: 'EXPLORE CAMPAIGN',
      ctaUrl: '/shop',
      startDate: new Date().toISOString().slice(0, 10),
      endDate: '2027-02-28',
      status: 'Scheduled',
      priority: state.banners.length + 1,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    saveBanner(editing, currentUser?.name);
    setEditing(null);
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="WEBSITE MANAGEMENT"
        title="Banners & Campaigns"
        description="Customize the live top announcement bar above the navbar, schedule seasonal winter campaigns, and manage storefront creative assets."
        actions={
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-2 bg-[#191919] text-[#F5F4F0] px-5 py-2.5 text-[10px] font-medium tracking-[0.2em] uppercase hover:bg-[#333333] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Campaign</span>
          </button>
        }
      />

      {/* Top Storefront Announcement Bar Customizer */}
      <AdminCard className="p-6 mb-8">
        <div className="pb-4 mb-5 border-b border-[#E8E6E1] flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[9.5px] font-semibold tracking-[0.24em] uppercase text-[#A99B89]">
              TOP STOREFRONT ANNOUNCEMENT STRIP
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#191919] mt-0.5">
              Top Announcement Banner
            </h2>
            <p className="text-[12px] text-[#85817A] mt-0.5">
              Edit rotating promotional messages, destination links, rotation speed, colors, and utility links displayed directly above the navbar.
            </p>
          </div>
        </div>
        <AnnouncementBannerEditor
          config={announcementDraft}
          onChange={setAnnouncementDraft}
          onPublishLive={() => publishAnnouncementBar(announcementDraft, currentUser?.name)}
        />
      </AdminCard>

      <div className="mb-4">
        <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A]">
          SEASONAL CAMPAIGN BANNERS ({state.banners.length})
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 space-y-4">
          {state.banners.map((banner) => (
            <AdminCard key={banner.id} className="overflow-hidden flex flex-col sm:flex-row">
              <div className="sm:w-52 h-44 sm:h-auto bg-[#171717] shrink-0 overflow-hidden">
                <img
                  src={banner.desktopImage}
                  alt={banner.title}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase text-[#A99B89]">
                      Priority #{banner.priority}
                    </span>
                    <StatusBadge status={banner.status} />
                  </div>
                  <h3 className="text-[15px] font-semibold tracking-[0.14em] uppercase text-[#191919] mt-2">
                    {banner.title}
                  </h3>
                  <p className="text-[12px] text-[#85817A] mt-1">{banner.subtitle}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-[#85817A]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {banner.startDate} → {banner.endDate}
                    </span>
                    <span className="font-mono text-[10px] text-[#191919] bg-[#F5F4F0] px-2 py-0.5 border border-[#E8E6E1]">
                      {banner.ctaLabel} ({banner.ctaUrl})
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#E8E6E1] flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing({ ...banner })}
                    className="px-3 py-1.5 border border-[#E8E6E1] hover:border-[#191919] text-[10px] tracking-[0.16em] uppercase inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit2 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(banner)}
                    className="p-1.5 border border-[#E8E6E1] text-[#8A2C2C] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>

        <div className="xl:col-span-5">
          {editing ? (
            <AdminCard className="p-6">
              <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919] pb-3 border-b border-[#E8E6E1]">
                {editing.title ? 'Edit Campaign' : 'Schedule New Campaign'}
              </h2>
              <form onSubmit={handleSave} className="mt-5 space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                    Campaign Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={editing.subtitle}
                    onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                    className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[13px]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                      CTA Label
                    </label>
                    <input
                      type="text"
                      value={editing.ctaLabel}
                      onChange={(e) => setEditing({ ...editing, ctaLabel: e.target.value })}
                      className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                      CTA URL
                    </label>
                    <input
                      type="text"
                      value={editing.ctaUrl}
                      onChange={(e) => setEditing({ ...editing, ctaUrl: e.target.value })}
                      className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={editing.startDate}
                      onChange={(e) => setEditing({ ...editing, startDate: e.target.value })}
                      className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={editing.endDate}
                      onChange={(e) => setEditing({ ...editing, endDate: e.target.value })}
                      className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                      Status
                    </label>
                    <select
                      value={editing.status}
                      onChange={(e) =>
                        setEditing({ ...editing, status: e.target.value as CampaignStatus })
                      }
                      className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px]"
                    >
                      <option value="Draft">Draft</option>
                      <option value="Scheduled">Scheduled</option>
                      <option value="Active">Active</option>
                      <option value="Ended">Ended</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                      Priority
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={editing.priority}
                      onChange={(e) =>
                        setEditing({ ...editing, priority: Number(e.target.value) || 1 })
                      }
                      className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#85817A] mb-1">
                      Desktop Creative
                    </p>
                    <img
                      src={editing.desktopImage}
                      alt="Desktop"
                      className="w-full h-24 object-cover object-top border border-[#E8E6E1] mb-1.5"
                    />
                    <button
                      type="button"
                      onClick={() => setPickerTarget('desktopImage')}
                      className="w-full py-1.5 border border-[#191919] text-[10px] uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ImageIcon className="w-3 h-3" /> Select
                    </button>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#85817A] mb-1">
                      Mobile Creative
                    </p>
                    <img
                      src={editing.mobileImage}
                      alt="Mobile"
                      className="w-full h-24 object-cover object-top border border-[#E8E6E1] mb-1.5"
                    />
                    <button
                      type="button"
                      onClick={() => setPickerTarget('mobileImage')}
                      className="w-full py-1.5 border border-[#191919] text-[10px] uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ImageIcon className="w-3 h-3" /> Select
                    </button>
                  </div>
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-[#191919] text-[#F5F4F0] py-3 text-[11px] font-medium tracking-[0.2em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Campaign
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="px-4 py-3 border border-[#E8E6E1] text-[11px] uppercase tracking-[0.16em] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </AdminCard>
          ) : (
            <AdminCard className="p-8 text-center text-[#85817A]">
              <p className="font-editorial text-2xl text-[#191919]">Campaign Scheduler</p>
              <p className="text-[13px] mt-2">
                Select any campaign to edit creative assets, priority, or schedule dates—or launch a
                new seasonal campaign.
              </p>
            </AdminCard>
          )}
        </div>
      </div>

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        title="Select Campaign Creative"
        onClose={() => setPickerTarget(null)}
        onSelect={(asset) => {
          if (!editing || !pickerTarget) return;
          setEditing({ ...editing, [pickerTarget]: asset.url });
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title}"?`}
        description="This campaign will be permanently removed."
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteBanner(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
