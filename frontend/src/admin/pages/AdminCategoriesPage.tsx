import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Edit2, Eye, EyeOff, Image as ImageIcon, Plus, Save, Trash2 } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { AdminCategory } from '../types/admin';
import {
  AccessDeniedPanel,
  AdminCard,
  AdminPageHeader,
  ConfirmDialog,
  StatusBadge,
} from '../components/AdminUI';
import { MediaPickerModal } from '../components/MediaPickerModal';

export const AdminCategoriesPage: React.FC = () => {
  const { state, saveCategory, deleteCategory, reorderCategory } = useCms();
  const { currentUser, can } = useAdminAuth();

  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [pickerTarget, setPickerTarget] = useState<'image' | 'hoverBanner' | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null);

  if (!can('categories:manage')) {
    return <AccessDeniedPanel requiredRole="Content Manager / Admin" />;
  }

  const startNew = () => {
    setEditing({
      id: `cat-${Date.now()}`,
      slug: '',
      name: '',
      description: '',
      image: '/images/cat-men.jpg',
      hoverBanner: '/images/campaign-banner.jpg',
      featuredProductId: state.products[0]?.id ?? 'enc-01',
      visible: true,
      order: state.categories.length + 1,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    const slug =
      editing.slug.trim() ||
      editing.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    saveCategory({ ...editing, slug }, currentUser?.name);
    setEditing(null);
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="STORE MANAGEMENT"
        title="Categories"
        description="Manage top-level storefront departments, editorial portraits, sliding hover banners, visibility, and display order."
        actions={
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-2 bg-[#191919] text-[#F5F4F0] px-5 py-2.5 text-[10px] font-medium tracking-[0.2em] uppercase hover:bg-[#333333] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Category</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 space-y-4">
          {state.categories.map((cat, idx) => (
            <AdminCard key={cat.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-2 shrink-0">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-16 h-20 object-cover object-top bg-[#F5F4F0] border border-[#E8E6E1]"
                />
                <img
                  src={cat.hoverBanner}
                  alt={`${cat.name} banner`}
                  className="w-14 h-20 object-cover object-top bg-[#F5F4F0] border border-[#E8E6E1] opacity-80"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="text-[10px] font-mono text-[#A99B89]">#{cat.order}</span>
                  <h3 className="text-[14px] font-semibold tracking-[0.16em] uppercase text-[#191919]">
                    {cat.name}
                  </h3>
                  <StatusBadge status={cat.visible ? 'Published' : 'Hidden'} />
                </div>
                <p className="text-[12px] text-[#85817A] mt-1">{cat.description}</p>
                <p className="text-[10px] font-mono text-[#85817A] mt-1">/shop/{cat.slug}</p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => reorderCategory(cat.id, -1)}
                  className="p-2 border border-[#E8E6E1] disabled:opacity-35 hover:border-[#191919] cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === state.categories.length - 1}
                  onClick={() => reorderCategory(cat.id, 1)}
                  className="p-2 border border-[#E8E6E1] disabled:opacity-35 hover:border-[#191919] cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => saveCategory({ ...cat, visible: !cat.visible }, currentUser?.name)}
                  title={cat.visible ? 'Hide category' : 'Show category'}
                  className="p-2 border border-[#E8E6E1] hover:border-[#191919] cursor-pointer"
                >
                  {cat.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-[#85817A]" />}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing({ ...cat })}
                  className="p-2 border border-[#E8E6E1] hover:border-[#191919] cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                {idx >= 4 && (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    className="p-2 border border-[#E8E6E1] text-[#8A2C2C] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </AdminCard>
          ))}
        </div>

        {/* Right Editor Inspector */}
        <div className="xl:col-span-5">
          {editing ? (
            <AdminCard className="p-6">
              <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919] pb-3 border-b border-[#E8E6E1]">
                {editing.name ? `Edit Category — ${editing.name}` : 'New Category'}
              </h2>
              <form onSubmit={handleSave} className="mt-5 space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value.toUpperCase() })}
                    className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                    Slug
                  </label>
                  <input
                    type="text"
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value.toLowerCase() })}
                    className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                    Editorial Description
                  </label>
                  <textarea
                    rows={2}
                    value={editing.description}
                    onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                    className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                      Primary Portrait
                    </p>
                    <img
                      src={editing.image}
                      alt="Primary"
                      className="w-full aspect-[3/4] object-cover object-top bg-[#F5F4F0] border border-[#E8E6E1] mb-2"
                    />
                    <button
                      type="button"
                      onClick={() => setPickerTarget('image')}
                      className="w-full py-2 border border-[#191919] text-[10px] tracking-[0.16em] uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Select Image</span>
                    </button>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                      Hover / Banner Look
                    </p>
                    <img
                      src={editing.hoverBanner}
                      alt="Hover Banner"
                      className="w-full aspect-[3/4] object-cover object-top bg-[#F5F4F0] border border-[#E8E6E1] mb-2"
                    />
                    <button
                      type="button"
                      onClick={() => setPickerTarget('hoverBanner')}
                      className="w-full py-2 border border-[#191919] text-[10px] tracking-[0.16em] uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Select Banner</span>
                    </button>
                  </div>
                </div>

                <label className="flex items-center justify-between pt-2 text-[12px] text-[#191919]">
                  <span>Visible on Storefront</span>
                  <input
                    type="checkbox"
                    checked={editing.visible}
                    onChange={(e) => setEditing({ ...editing, visible: e.target.checked })}
                    className="accent-[#191919] w-4 h-4"
                  />
                </label>

                <div className="pt-3 flex items-center gap-2.5">
                  <button
                    type="submit"
                    className="flex-1 bg-[#191919] text-[#F5F4F0] py-3 text-[11px] font-medium tracking-[0.2em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Category</span>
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
              <p className="font-editorial text-2xl text-[#191919]">Category Inspector</p>
              <p className="text-[13px] mt-2">
                Select any category on the left to update its cover portrait, hover banner,
                description, or visibility on the storefront.
              </p>
            </AdminCard>
          )}
        </div>
      </div>

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        title="Select Category Image"
        onClose={() => setPickerTarget(null)}
        onSelect={(asset) => {
          if (!editing || !pickerTarget) return;
          setEditing({ ...editing, [pickerTarget]: asset.url });
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete category "${deleteTarget?.name}"?`}
        description="This category will no longer appear in storefront showcases."
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteCategory(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
