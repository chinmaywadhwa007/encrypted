import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { DepartmentSlug } from '../../types/store';
import { AccessDeniedPanel, AdminCard, AdminPageHeader } from '../components/AdminUI';
import { MediaPickerModal } from '../components/MediaPickerModal';

const DEPTS: DepartmentSlug[] = ['men', 'women', 'kids', 'accessories'];

export const AdminMegaMenuPage: React.FC = () => {
  const {
    state,
    hasUnpublishedMegaMenus,
    updateMegaMenuDraft,
    publishMegaMenus,
    discardMegaMenuDraft,
  } = useCms();
  const { currentUser, can } = useAdminAuth();

  const [activeDept, setActiveDept] = useState<DepartmentSlug>('women');
  const [pickerOpen, setPickerOpen] = useState(false);

  if (!can('navigation:manage')) {
    return <AccessDeniedPanel requiredRole="Content Manager / Admin" />;
  }

  const menu = state.megaMenusDraft[activeDept];

  const patchMenu = (patch: Partial<typeof menu>) => {
    updateMegaMenuDraft(activeDept, { ...menu, ...patch });
  };

  const addColumn = () => {
    patchMenu({
      columns: [
        ...menu.columns,
        {
          heading: 'NEW COLUMN',
          links: [{ label: 'Featured Link', to: `/shop/${activeDept}` }],
        },
      ],
    });
  };

  const deleteColumn = (colIdx: number) => {
    patchMenu({
      columns: menu.columns.filter((_, i) => i !== colIdx),
    });
  };

  const updateColumnHeading = (colIdx: number, heading: string) => {
    patchMenu({
      columns: menu.columns.map((c, i) => (i === colIdx ? { ...c, heading } : c)),
    });
  };

  const addLink = (colIdx: number) => {
    patchMenu({
      columns: menu.columns.map((c, i) =>
        i === colIdx
          ? {
              ...c,
              links: [...c.links, { label: 'New Item', to: `/shop/${activeDept}` }],
            }
          : c,
      ),
    });
  };

  const updateLink = (colIdx: number, linkIdx: number, field: 'label' | 'to', value: string) => {
    patchMenu({
      columns: menu.columns.map((c, i) =>
        i === colIdx
          ? {
              ...c,
              links: c.links.map((l, j) => (j === linkIdx ? { ...l, [field]: value } : l)),
            }
          : c,
      ),
    });
  };

  const deleteLink = (colIdx: number, linkIdx: number) => {
    patchMenu({
      columns: menu.columns.map((c, i) =>
        i === colIdx ? { ...c, links: c.links.filter((_, j) => j !== linkIdx) } : c,
      ),
    });
  };

  const moveLink = (colIdx: number, linkIdx: number, dir: -1 | 1) => {
    const links = [...menu.columns[colIdx].links];
    const target = linkIdx + dir;
    if (target < 0 || target >= links.length) return;
    [links[linkIdx], links[target]] = [links[target], links[linkIdx]];
    patchMenu({
      columns: menu.columns.map((c, i) => (i === colIdx ? { ...c, links } : c)),
    });
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="WEBSITE MANAGEMENT"
        title="Navigation & Mega Menu Editor"
        description="Customize columns, links, taglines, and featured editorial photography for MEN, WOMEN, KIDS, and ACCESSORIES—preserving the compact COS-style storefront mega menu."
        actions={
          <>
            {hasUnpublishedMegaMenus && (
              <span className="px-3 py-2 bg-[#EFECE5] border border-[#A99B89] text-[10px] font-semibold tracking-[0.18em] uppercase">
                Unpublished Draft
              </span>
            )}
            <button
              type="button"
              onClick={discardMegaMenuDraft}
              disabled={!hasUnpublishedMegaMenus}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[#E8E6E1] bg-[#FFFFFF] text-[10px] tracking-[0.18em] uppercase text-[#85817A] hover:text-[#191919] disabled:opacity-40 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Discard
            </button>
            <button
              type="button"
              onClick={() => publishMegaMenus(currentUser?.name)}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#191919] text-[#F5F4F0] text-[10px] font-semibold tracking-[0.2em] uppercase hover:bg-[#333333] cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Publish Navigation
            </button>
          </>
        }
      />

      {/* Department Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-2">
          {DEPTS.map((slug) => (
            <button
              key={slug}
              type="button"
              onClick={() => setActiveDept(slug)}
              className={`px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] uppercase border transition-colors cursor-pointer ${
                activeDept === slug
                  ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                  : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1] hover:text-[#191919]'
              }`}
            >
              {slug}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2.5 bg-[#FFFFFF] border border-[#E8E6E1] px-4 py-2 text-[11px] tracking-[0.16em] uppercase text-[#191919] cursor-pointer">
          <span>Dropdown Visible in Navbar</span>
          <input
            type="checkbox"
            checked={menu.visible}
            onChange={(e) => patchMenu({ visible: e.target.checked })}
            className="accent-[#191919] w-4 h-4"
          />
        </label>
      </div>

      {/* Live Inline Mega Menu Preview (exact COS-style 4-column layout) */}
      <AdminCard className="mb-6 overflow-hidden">
        <div className="px-5 py-2.5 bg-[#171717] text-[#F5F4F0] flex items-center justify-between text-[10px] tracking-[0.22em] uppercase">
          <span>LIVE MEGA MENU DROPDOWN PREVIEW — {menu.label}</span>
          <span className="text-[#A99B89]">21% · 21% · 21% · 37% EDITORIAL GRID</span>
        </div>
        <div className="bg-[#F7F6F2] px-7 py-6">
          <div className="flex items-center justify-between pb-3.5 mb-5 border-b border-[#111111]/10">
            <span className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#76726A]">
              {menu.tagline}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] uppercase text-[#333333]">
              VIEW ALL {menu.label} <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[21fr_21fr_21fr_37fr] gap-7 items-start">
            {menu.columns.slice(0, 3).map((col) => (
              <div key={col.heading}>
                <h4 className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#111111] mb-3">
                  {col.heading}
                </h4>
                <ul className="space-y-2">
                  {col.links.map((link, idx) => (
                    <li key={`${link.label}-${idx}`} className="text-[12.5px] text-[#44423E]">
                      {link.label}
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <div className="w-full aspect-[4/3] max-h-[210px] overflow-hidden bg-[#1D1D1D]">
                <img
                  src={menu.featured.image}
                  alt={menu.featured.title}
                  className="w-full h-full object-cover object-[50%_18%]"
                />
              </div>
              <div className="pt-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#111111]">
                    {menu.featured.title}
                  </p>
                  <p className="text-[12px] text-[#595650] mt-0.5 truncate">
                    {menu.featured.subtitle}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#111111] shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </AdminCard>

      {/* Editors Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Columns & Links */}
        <div className="xl:col-span-8 space-y-4">
          <AdminCard className="p-5">
            <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
              Top Announcement Tagline
            </label>
            <input
              type="text"
              value={menu.tagline}
              onChange={(e) => patchMenu({ tagline: e.target.value })}
              className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[12px] tracking-[0.14em] uppercase"
            />
          </AdminCard>

          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919]">
              Navigation Columns ({menu.columns.length})
            </h3>
            <button
              type="button"
              onClick={addColumn}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#191919] text-[10px] font-medium tracking-[0.18em] uppercase cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Column
            </button>
          </div>

          <div className="space-y-4">
            {menu.columns.map((col, colIdx) => (
              <AdminCard key={colIdx} className="p-5 space-y-3">
                <div className="flex items-center gap-3 pb-3 border-b border-[#E8E6E1]">
                  <input
                    type="text"
                    value={col.heading}
                    onChange={(e) => updateColumnHeading(colIdx, e.target.value.toUpperCase())}
                    className="flex-1 bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#191919]"
                  />
                  <button
                    type="button"
                    onClick={() => addLink(colIdx)}
                    className="px-3 py-2 border border-[#E8E6E1] hover:border-[#191919] text-[10px] tracking-[0.14em] uppercase cursor-pointer"
                  >
                    + Link
                  </button>
                  {menu.columns.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteColumn(colIdx)}
                      aria-label="Delete column"
                      className="p-2 border border-[#E8E6E1] text-[#8A2C2C] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {col.links.map((link, linkIdx) => (
                    <div key={linkIdx} className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <input
                        type="text"
                        value={link.label}
                        onChange={(e) => updateLink(colIdx, linkIdx, 'label', e.target.value)}
                        placeholder="Link label"
                        className="flex-1 bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-1.5 text-[12px]"
                      />
                      <input
                        type="text"
                        value={link.to}
                        onChange={(e) => updateLink(colIdx, linkIdx, 'to', e.target.value)}
                        placeholder="/shop/women"
                        className="sm:w-56 bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-1.5 text-[11px] font-mono text-[#85817A]"
                      />
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={linkIdx === 0}
                          onClick={() => moveLink(colIdx, linkIdx, -1)}
                          className="p-1.5 border border-[#E8E6E1] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={linkIdx === col.links.length - 1}
                          onClick={() => moveLink(colIdx, linkIdx, 1)}
                          className="p-1.5 border border-[#E8E6E1] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteLink(colIdx, linkIdx)}
                          className="p-1.5 border border-[#E8E6E1] text-[#8A2C2C] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </AdminCard>
            ))}
          </div>
        </div>

        {/* Right: Featured Editorial Card Inspector */}
        <AdminCard className="xl:col-span-4 p-5 space-y-4 self-start">
          <h3 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919] pb-3 border-b border-[#E8E6E1]">
            Featured Editorial Panel
          </h3>
          <div className="aspect-[4/3] bg-[#1D1D1D] overflow-hidden border border-[#E8E6E1]">
            <img
              src={menu.featured.image}
              alt={menu.featured.title}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="w-full py-2 border border-[#191919] text-[10px] font-medium tracking-[0.18em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5" /> Change Featured Image
          </button>

          <div>
            <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
              Featured Title
            </label>
            <input
              type="text"
              value={menu.featured.title}
              onChange={(e) =>
                patchMenu({ featured: { ...menu.featured, title: e.target.value.toUpperCase() } })
              }
              className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px]"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
              Featured Description
            </label>
            <textarea
              rows={2}
              value={menu.featured.subtitle}
              onChange={(e) =>
                patchMenu({ featured: { ...menu.featured, subtitle: e.target.value } })
              }
              className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px]"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
              Featured Destination URL
            </label>
            <input
              type="text"
              value={menu.featured.to}
              onChange={(e) =>
                patchMenu({ featured: { ...menu.featured, to: e.target.value } })
              }
              className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px] font-mono"
            />
          </div>
        </AdminCard>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        title="Select Mega Menu Featured Image"
        selectedUrl={menu.featured.image}
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => patchMenu({ featured: { ...menu.featured, image: asset.url } })}
      />
    </div>
  );
};
