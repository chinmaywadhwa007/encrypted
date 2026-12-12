import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  GripVertical,
  Image as ImageIcon,
  Monitor,
  RotateCcw,
  Save,
  Smartphone,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { HomepageSection } from '../types/admin';
import { AccessDeniedPanel, AdminCard, AdminPageHeader } from '../components/AdminUI';
import { MediaPickerModal } from '../components/MediaPickerModal';
import { AnnouncementBannerEditor } from '../components/AnnouncementBannerEditor';
import { DesignPhilosophyEditor } from '../components/DesignPhilosophyEditor';
import {
  applyAnnouncementConfigToSection,
  resolveAnnouncementBarConfig,
} from '../utils/announcementUtils';
import { resolvePhilosophyCards } from '../utils/philosophyUtils';

const BG_SWATCHES = ['#F5F4F0', '#EAE7E0', '#FFFFFF', '#111111', '#171717'];

export const AdminHomepageBuilderPage: React.FC = () => {
  const {
    state,
    hasUnpublishedHomepage,
    updateHomepageDraft,
    publishHomepage,
    discardHomepageDraft,
    publishAnnouncementBar,
    notifyAdmin,
  } = useCms();
  const { currentUser, can } = useAdminAuth();

  const sections = state.homepageDraft;
  const [selectedId, setSelectedId] = useState<string>(sections[1]?.id ?? sections[0]?.id ?? '');
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [pickerField, setPickerField] = useState<'image' | 'mobileImage' | null>(null);

  if (!can('homepage:manage')) {
    return <AccessDeniedPanel requiredRole="Content Manager / Admin" />;
  }

  const activeSection = sections.find((s) => s.id === selectedId) ?? sections[0];

  const updateActive = (patch: Partial<HomepageSection>) => {
    if (!activeSection) return;
    updateHomepageDraft(
      sections.map((s) => (s.id === activeSection.id ? { ...s, ...patch } : s)),
    );
  };

  const toggleEnabled = (id: string) => {
    updateHomepageDraft(
      sections.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)),
    );
  };

  const moveSection = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= sections.length || fromIdx === toIdx) return;
    const copy = [...sections];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    updateHomepageDraft(copy);
  };

  const handleDrop = (targetIndex: number) => {
    if (dragIndex !== null && dragIndex !== targetIndex) {
      moveSection(dragIndex, targetIndex);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="WEBSITE MANAGEMENT — VISUAL CMS"
        title="Homepage Builder"
        description="Drag and drop sections to reorder, edit copy and imagery, preview in desktop or mobile mode, save drafts, and publish directly to the live ENCRIPTED storefront."
        actions={
          <>
            {hasUnpublishedHomepage && (
              <span className="px-3 py-2 bg-[#EFECE5] border border-[#A99B89] text-[10px] font-semibold tracking-[0.18em] uppercase text-[#191919]">
                Unpublished Draft Changes
              </span>
            )}
            <button
              type="button"
              onClick={discardHomepageDraft}
              disabled={!hasUnpublishedHomepage}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[#E8E6E1] bg-[#FFFFFF] text-[10px] tracking-[0.18em] uppercase text-[#85817A] hover:text-[#191919] disabled:opacity-40 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Discard</span>
            </button>
            <button
              type="button"
              onClick={() => notifyAdmin('Draft saved locally (not yet live on storefront)', 'info')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#191919] bg-[#FFFFFF] text-[10px] font-medium tracking-[0.18em] uppercase text-[#191919] hover:bg-[#F5F4F0] cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Draft</span>
            </button>
            <button
              type="button"
              onClick={() => publishHomepage(currentUser?.name)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#191919] text-[#F5F4F0] text-[10px] font-semibold tracking-[0.2em] uppercase hover:bg-[#333333] cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Publish Live</span>
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Column 1: Drag-and-Drop Section List */}
        <AdminCard className="xl:col-span-3 overflow-hidden">
          <div className="px-4 py-3.5 bg-[#F5F4F0] border-b border-[#E8E6E1]">
            <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#191919]">
              Homepage Sections ({sections.filter((s) => s.enabled).length}/{sections.length} Active)
            </p>
            <p className="text-[10px] text-[#85817A] mt-0.5">
              Drag handle or use arrows to reorder
            </p>
          </div>
          <div className="divide-y divide-[#E8E6E1]">
            {sections.map((section, idx) => {
              const isSelected = section.id === activeSection?.id;
              const isDropTarget = dragOverIndex === idx && dragIndex !== idx;
              return (
                <div
                  key={section.id}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverIndex(idx);
                  }}
                  onDragLeave={() => setDragOverIndex(null)}
                  onDrop={() => handleDrop(idx)}
                  onDragEnd={() => {
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  className={`px-3 py-2.5 flex items-center gap-2 transition-colors ${
                    isSelected ? 'bg-[#191919] text-[#F5F4F0]' : 'bg-[#FFFFFF] hover:bg-[#F5F4F0]'
                  } ${isDropTarget ? 'border-t-2 border-t-[#A99B89]' : ''}`}
                >
                  <GripVertical
                    className={`w-4 h-4 shrink-0 cursor-grab ${
                      isSelected ? 'text-[#A99B89]' : 'text-[#85817A]'
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setSelectedId(section.id)}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <p
                      className={`text-[11px] font-medium truncate ${
                        !section.enabled ? 'line-through opacity-55' : ''
                      }`}
                    >
                      {idx + 1}. {section.label}
                    </p>
                  </button>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, idx - 1)}
                      aria-label="Move up"
                      className={`p-1 disabled:opacity-30 cursor-pointer ${
                        isSelected ? 'text-[#EAE7E0] hover:text-white' : 'text-[#85817A] hover:text-[#191919]'
                      }`}
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sections.length - 1}
                      onClick={() => moveSection(idx, idx + 1)}
                      aria-label="Move down"
                      className={`p-1 disabled:opacity-30 cursor-pointer ${
                        isSelected ? 'text-[#EAE7E0] hover:text-white' : 'text-[#85817A] hover:text-[#191919]'
                      }`}
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleEnabled(section.id)}
                      aria-label={section.enabled ? 'Disable section' : 'Enable section'}
                      className={`p-1 cursor-pointer ${
                        isSelected
                          ? 'text-[#EAE7E0] hover:text-white'
                          : section.enabled
                            ? 'text-[#191919]'
                            : 'text-[#85817A]/50'
                      }`}
                    >
                      {section.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </AdminCard>

        {/* Column 2: Active Section Field Editor */}
        {activeSection && (
          <AdminCard className="xl:col-span-4 p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E6E1]">
              <div>
                <p className="text-[9px] font-semibold tracking-[0.24em] uppercase text-[#A99B89]">
                  SECTION #{activeSection.order} INSPECTOR
                </p>
                <h2 className="font-editorial text-2xl text-[#191919]">
                  {activeSection.label}
                </h2>
              </div>
              <label className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] cursor-pointer">
                <span>{activeSection.enabled ? 'Enabled' : 'Disabled'}</span>
                <input
                  type="checkbox"
                  checked={activeSection.enabled}
                  onChange={(e) => updateActive({ enabled: e.target.checked })}
                  className="accent-[#191919] w-4 h-4"
                />
              </label>
            </div>

            {activeSection.type === 'announcement_bar' ? (
              <AnnouncementBannerEditor
                compact
                config={resolveAnnouncementBarConfig(activeSection)}
                onChange={(nextConfig) => {
                  const patched = applyAnnouncementConfigToSection(activeSection, nextConfig);
                  updateHomepageDraft(
                    sections.map((s) => (s.id === activeSection.id ? patched : s)),
                  );
                }}
                onPublishLive={() =>
                  publishAnnouncementBar(
                    resolveAnnouncementBarConfig(activeSection),
                    currentUser?.name,
                  )
                }
              />
            ) : activeSection.type === 'design_philosophy' ? (
              <DesignPhilosophyEditor
                section={activeSection}
                onUpdateSection={updateActive}
              />
            ) : (
              <>
                <div>
                  <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                    Heading
                  </label>
                  <input
                    type="text"
                    value={activeSection.heading}
                    onChange={(e) => updateActive({ heading: e.target.value })}
                    className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[13px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                    Subtitle / Eyebrow
                  </label>
                  <input
                    type="text"
                    value={activeSection.subtitle}
                    onChange={(e) => updateActive({ subtitle: e.target.value })}
                    className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[13px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={activeSection.description}
                    onChange={(e) => updateActive({ description: e.target.value })}
                    className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[13px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                      Primary CTA Text
                    </label>
                    <input
                      type="text"
                      value={activeSection.ctaText}
                      onChange={(e) => updateActive({ ctaText: e.target.value })}
                      className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                      CTA Destination URL
                    </label>
                    <input
                      type="text"
                      value={activeSection.ctaUrl}
                      onChange={(e) => updateActive({ ctaUrl: e.target.value })}
                      className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px] font-mono"
                    />
                  </div>
                </div>

                {/* Background Swatch Picker */}
                <div>
                  <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-2">
                    Section Background ({activeSection.backgroundColor})
                  </label>
                  <div className="flex items-center gap-2.5">
                    {BG_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => updateActive({ backgroundColor: hex })}
                        aria-label={`Set background ${hex}`}
                        className={`w-7 h-7 border cursor-pointer ${
                          activeSection.backgroundColor.toUpperCase() === hex
                            ? 'ring-2 ring-[#191919] ring-offset-2'
                            : 'border-[#191919]/25'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* Desktop & Mobile Image Selectors */}
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E8E6E1]">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#85817A] mb-1.5">
                      Desktop Image
                    </p>
                    {activeSection.image ? (
                      <img
                        src={activeSection.image}
                        alt="Desktop preview"
                        className="w-full h-24 object-cover object-top border border-[#E8E6E1] mb-1.5"
                      />
                    ) : (
                      <div className="w-full h-24 bg-[#F5F4F0] border border-dashed border-[#E8E6E1] flex items-center justify-center text-[10px] text-[#85817A] mb-1.5">
                        No image
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setPickerField('image')}
                      className="w-full py-1.5 border border-[#191919] text-[10px] tracking-[0.14em] uppercase inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ImageIcon className="w-3 h-3" /> Choose
                    </button>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#85817A] mb-1.5">
                      Mobile Image
                    </p>
                    {activeSection.mobileImage ? (
                      <img
                        src={activeSection.mobileImage}
                        alt="Mobile preview"
                        className="w-full h-24 object-cover object-top border border-[#E8E6E1] mb-1.5"
                      />
                    ) : (
                      <div className="w-full h-24 bg-[#F5F4F0] border border-dashed border-[#E8E6E1] flex items-center justify-center text-[10px] text-[#85817A] mb-1.5">
                        Uses desktop
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setPickerField('mobileImage')}
                      className="w-full py-1.5 border border-[#191919] text-[10px] tracking-[0.14em] uppercase inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ImageIcon className="w-3 h-3" /> Choose
                    </button>
                  </div>
                </div>
              </>
            )}
          </AdminCard>
        )}

        {/* Column 3: Live Storefront Preview Frame (Desktop & Mobile Modes) */}
        <AdminCard className="xl:col-span-5 overflow-hidden">
          <div className="px-4 py-3 bg-[#F5F4F0] border-b border-[#E8E6E1] flex items-center justify-between">
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#191919]">
              Live Draft Preview
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPreviewMode('desktop')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] border cursor-pointer ${
                  previewMode === 'desktop'
                    ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                    : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1]'
                }`}
              >
                <Monitor className="w-3 h-3" /> Desktop
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('mobile')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] border cursor-pointer ${
                  previewMode === 'mobile'
                    ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                    : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1]'
                }`}
              >
                <Smartphone className="w-3 h-3" /> Mobile
              </button>
            </div>
          </div>

          <div className="p-4 bg-[#EAE7E0]/60 max-h-[760px] overflow-y-auto flex justify-center">
            <div
              className={`bg-[#F5F4F0] border border-[#191919]/15 shadow-sm overflow-hidden transition-all duration-300 ${
                previewMode === 'mobile' ? 'w-[320px]' : 'w-full'
              }`}
            >
              {/* Simulated Announcement Bar Directly Above Navbar */}
              {(() => {
                const annSec = sections.find((s) => s.type === 'announcement_bar');
                if (!annSec || !annSec.enabled) return null;
                const annCfg = resolveAnnouncementBarConfig(annSec);
                const firstActive = annCfg.messages.find((m) => m.enabled && m.text.trim());
                return (
                  <div
                    onClick={() => setSelectedId(annSec.id)}
                    style={{
                      backgroundColor: annCfg.useThemeColors ? '#111111' : annCfg.backgroundColor,
                      color: annCfg.useThemeColors ? '#F5F4F0' : annCfg.textColor,
                    }}
                    className={`py-2 px-3 text-center text-[8px] tracking-[0.2em] uppercase cursor-pointer border-b border-black/10 truncate ${
                      annSec.id === activeSection?.id ? 'ring-2 ring-inset ring-[#A99B89]' : ''
                    }`}
                  >
                    {firstActive?.text || annSec.heading}
                  </div>
                );
              })()}

              {/* Simulated Storefront Nav */}
              <div className="h-10 px-4 bg-[#F5F4F0] border-b border-[#111111]/10 flex items-center justify-between text-[9px] tracking-[0.24em] font-bold uppercase text-[#111111]">
                <span>{previewMode === 'mobile' ? '☰' : 'MEN · WOMEN · KIDS'}</span>
                <span>{state.settings.logoText}</span>
                <span>BAG</span>
              </div>

              {/* Render Enabled Draft Sections in Exact Order */}
              {sections
                .filter((s) => s.enabled && s.type !== 'announcement_bar')
                .map((sec) => {
                  const isDark =
                    sec.backgroundColor.toLowerCase() === '#111111' ||
                    sec.backgroundColor.toLowerCase() === '#171717';
                  const isFocused = sec.id === activeSection?.id;
                  const imgSrc =
                    previewMode === 'mobile' && sec.mobileImage ? sec.mobileImage : sec.image;

                  return (
                    <div
                      key={sec.id}
                      onClick={() => setSelectedId(sec.id)}
                      style={{ backgroundColor: sec.backgroundColor }}
                      className={`relative cursor-pointer transition-all border-b border-black/10 ${
                        isDark ? 'text-[#F5F4F0]' : 'text-[#111111]'
                      } ${isFocused ? 'ring-2 ring-inset ring-[#A99B89]' : ''}`}
                    >
                      {sec.type === 'design_philosophy' ? (
                        <div className="p-4 space-y-3 overflow-hidden">
                          <div>
                            <p className="text-[7px] tracking-[0.22em] uppercase opacity-65">
                              {sec.subtitle}
                            </p>
                            <p className="font-editorial text-xl uppercase leading-none mt-1">
                              {sec.heading}
                            </p>
                          </div>
                          <div className="space-y-1.5 pt-1">
                            {resolvePhilosophyCards(sec)
                              .filter((c) => c.enabled)
                              .map((c, ci) => (
                                <div
                                  key={c.id}
                                  style={{
                                    backgroundColor: c.backgroundColor,
                                    color: c.textColor,
                                    transform:
                                      previewMode === 'desktop'
                                        ? `rotate(${c.rotationDeg * 0.6}deg)`
                                        : undefined,
                                  }}
                                  className={`px-2.5 py-2 border border-black/15 flex items-center justify-between gap-2 shadow-xs ${
                                    previewMode === 'desktop' && ci > 0 ? '-mt-1' : ''
                                  } ${
                                    previewMode === 'desktop'
                                      ? ci % 2 === 0
                                        ? 'mr-5'
                                        : 'ml-5'
                                      : ''
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <p className="text-[7px] font-mono tracking-[0.18em] uppercase opacity-75">
                                      {c.number} · {c.tag}
                                    </p>
                                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.06em] truncate">
                                      {c.title}
                                    </p>
                                  </div>
                                  {c.layout !== 'typography-only' && c.image && (
                                    <img
                                      src={c.image}
                                      alt={c.title}
                                      className="w-8 h-9 object-cover object-top shrink-0"
                                    />
                                  )}
                                </div>
                              ))}
                          </div>
                        </div>
                      ) : sec.type === 'hero_campaign' ? (
                        <div className="relative h-56 overflow-hidden flex items-end p-5">
                          {imgSrc && (
                            <img
                              src={imgSrc}
                              alt={sec.heading}
                              className="absolute inset-0 w-full h-full object-cover object-top opacity-80"
                            />
                          )}
                          <div className="relative z-10 bg-[#F5F4F0]/85 text-[#111111] p-3 max-w-[78%]">
                            <p className="text-[8px] tracking-[0.24em] uppercase">{sec.subtitle}</p>
                            <p className="font-editorial text-xl uppercase leading-none mt-1">
                              {sec.heading}
                            </p>
                            <p className="text-[10px] text-[#333333] mt-1">{sec.description}</p>
                            <span className="inline-block mt-2 px-2.5 py-1 bg-[#111111] text-[#F5F4F0] text-[8px] tracking-[0.18em] uppercase">
                              {sec.ctaText}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[8px] tracking-[0.22em] uppercase opacity-65">
                              {sec.subtitle}
                            </p>
                            <p className="font-editorial text-lg leading-tight mt-0.5 truncate">
                              {sec.heading}
                            </p>
                            <p className="text-[10px] opacity-75 mt-1 line-clamp-2">
                              {sec.description}
                            </p>
                            {sec.ctaText && (
                              <span
                                className={`inline-block mt-2 text-[8px] tracking-[0.2em] uppercase border-b pb-0.5 ${
                                  isDark ? 'border-white/50' : 'border-black/50'
                                }`}
                              >
                                {sec.ctaText} →
                              </span>
                            )}
                          </div>
                          {imgSrc && (
                            <img
                              src={imgSrc}
                              alt={sec.label}
                              className="w-16 h-20 object-cover object-top shrink-0 border border-black/10"
                            />
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </AdminCard>
      </div>

      <MediaPickerModal
        open={Boolean(pickerField)}
        title={`Select ${pickerField === 'mobileImage' ? 'Mobile' : 'Desktop'} Image`}
        onClose={() => setPickerField(null)}
        onSelect={(asset) => {
          if (!pickerField) return;
          updateActive({ [pickerField]: asset.url });
        }}
      />
    </div>
  );
};
