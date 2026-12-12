import React, { useState } from 'react';
import { Edit2, Image as ImageIcon, Plus, Save, Trash2 } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { AdminCollection } from '../types/admin';
import {
  AccessDeniedPanel,
  AdminCard,
  AdminPageHeader,
  ConfirmDialog,
  StatusBadge,
} from '../components/AdminUI';
import { MediaPickerModal } from '../components/MediaPickerModal';

export const AdminCollectionsPage: React.FC = () => {
  const { state, saveCollection, deleteCollection } = useCms();
  const { currentUser, can } = useAdminAuth();

  const [editing, setEditing] = useState<AdminCollection | null>(null);
  const [pickerTarget, setPickerTarget] = useState<'coverImage' | 'featuredImage' | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCollection | null>(null);

  if (!can('collections:manage')) {
    return <AccessDeniedPanel requiredRole="Content Manager / Admin" />;
  }

  const startNew = () => {
    const num = String(state.collections.length + 1).padStart(2, '0');
    setEditing({
      id: `col-${Date.now()}`,
      slug: '',
      number: num,
      name: '',
      subtitle: '',
      description: '',
      coverImage: '/images/col-outerwear.jpg',
      featuredImage: '/images/prod-wool-coat.jpg',
      featuredProductId: state.products[0]?.id ?? 'enc-01',
      productIds: [],
      sortOrder: state.collections.length + 1,
      published: true,
      seoTitle: '',
      seoDescription: '',
      cta: 'SHOP COLLECTION',
    });
  };

  const toggleProductInCollection = (productId: string) => {
    if (!editing) return;
    const exists = editing.productIds.includes(productId);
    setEditing({
      ...editing,
      productIds: exists
        ? editing.productIds.filter((id) => id !== productId)
        : [...editing.productIds, productId],
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    const slug =
      editing.slug.trim() ||
      editing.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    saveCollection({ ...editing, slug }, currentUser?.name);
    setEditing(null);
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="STORE MANAGEMENT"
        title="Collections"
        description="Curate seasonal edits, assign products, configure cover/featured photography, and manage SEO metadata."
        actions={
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-2 bg-[#191919] text-[#F5F4F0] px-5 py-2.5 text-[10px] font-medium tracking-[0.2em] uppercase hover:bg-[#333333] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Collection</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 self-start">
          {state.collections.map((col) => (
            <AdminCard key={col.id} className="overflow-hidden flex flex-col">
              <div className="relative aspect-[4/3] bg-[#F5F4F0] overflow-hidden">
                <img
                  src={col.coverImage}
                  alt={col.name}
                  className="w-full h-full object-cover object-top"
                />
                <span className="absolute top-3 left-3 bg-[#171717] text-[#F5F4F0] text-[10px] px-2 py-0.5 font-mono">
                  {col.number}
                </span>
                <div className="absolute top-3 right-3">
                  <StatusBadge status={col.published ? 'Published' : 'Draft'} />
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-[13px] font-semibold tracking-[0.16em] uppercase text-[#191919]">
                    {col.name}
                  </h3>
                  <p className="text-[12px] text-[#85817A] mt-1">{col.subtitle}</p>
                  <p className="text-[11px] text-[#A99B89] mt-2">
                    {col.productIds.length} products · /collection/{col.slug}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#E8E6E1] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      saveCollection({ ...col, published: !col.published }, currentUser?.name)
                    }
                    className="text-[10px] tracking-[0.18em] uppercase text-[#85817A] hover:text-[#191919] cursor-pointer"
                  >
                    {col.published ? 'Unpublish' : 'Publish'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditing({ ...col })}
                      className="p-1.5 border border-[#E8E6E1] hover:border-[#191919] cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(col)}
                      className="p-1.5 border border-[#E8E6E1] text-[#8A2C2C] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>

        {/* Right Editor */}
        <div className="xl:col-span-5">
          {editing ? (
            <AdminCard className="p-6">
              <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919] pb-3 border-b border-[#E8E6E1]">
                {editing.name ? `Edit Collection — ${editing.name}` : 'Create Collection'}
              </h2>
              <form onSubmit={handleSave} className="mt-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                      Collection Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={editing.name}
                      onChange={(e) => setEditing({ ...editing, name: e.target.value.toUpperCase() })}
                      className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                      Slug
                    </label>
                    <input
                      type="text"
                      value={editing.slug}
                      onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                      className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                      Sort Order
                    </label>
                    <input
                      type="number"
                      value={editing.sortOrder}
                      onChange={(e) =>
                        setEditing({ ...editing, sortOrder: Number(e.target.value) || 1 })
                      }
                      className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[13px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                    Short Subtitle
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
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#85817A] mb-1">
                      Cover Image
                    </p>
                    <img
                      src={editing.coverImage}
                      alt="Cover"
                      className="w-full aspect-[4/3] object-cover object-top border border-[#E8E6E1] mb-1.5"
                    />
                    <button
                      type="button"
                      onClick={() => setPickerTarget('coverImage')}
                      className="w-full py-1.5 border border-[#191919] text-[10px] uppercase tracking-[0.16em] inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ImageIcon className="w-3 h-3" /> Select Cover
                    </button>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#85817A] mb-1">
                      Hover / Featured Image
                    </p>
                    <img
                      src={editing.featuredImage}
                      alt="Featured"
                      className="w-full aspect-[4/3] object-cover object-top border border-[#E8E6E1] mb-1.5"
                    />
                    <button
                      type="button"
                      onClick={() => setPickerTarget('featuredImage')}
                      className="w-full py-1.5 border border-[#191919] text-[10px] uppercase tracking-[0.16em] inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ImageIcon className="w-3 h-3" /> Select Featured
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-2">
                    Assigned Products ({editing.productIds.length})
                  </p>
                  <div className="max-h-40 overflow-y-auto border border-[#E8E6E1] divide-y divide-[#E8E6E1] bg-[#F5F4F0]">
                    {state.products.map((prod) => (
                      <label
                        key={prod.id}
                        className="px-3 py-2 flex items-center justify-between text-[12px] cursor-pointer hover:bg-[#FFFFFF]"
                      >
                        <span className="truncate pr-2">{prod.name}</span>
                        <input
                          type="checkbox"
                          checked={editing.productIds.includes(prod.id)}
                          onChange={() => toggleProductInCollection(prod.id)}
                          className="accent-[#191919]"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E8E6E1] space-y-2.5">
                  <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#A99B89]">
                    SEO Metadata
                  </p>
                  <input
                    type="text"
                    placeholder="SEO Title"
                    value={editing.seoTitle}
                    onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                    className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px]"
                  />
                  <textarea
                    rows={2}
                    placeholder="SEO Meta Description"
                    value={editing.seoDescription}
                    onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })}
                    className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px]"
                  />
                </div>

                <div className="flex items-center gap-2.5 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-[#191919] text-[#F5F4F0] py-3 text-[11px] font-medium tracking-[0.2em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Collection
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
              <p className="font-editorial text-2xl text-[#191919]">Collection Editor</p>
              <p className="text-[13px] mt-2">
                Click Edit on any collection tile to change photography, assigned garments, or SEO
                metadata—or create a brand-new Winter collection.
              </p>
            </AdminCard>
          )}
        </div>
      </div>

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        title="Select Collection Image"
        onClose={() => setPickerTarget(null)}
        onSelect={(asset) => {
          if (!editing || !pickerTarget) return;
          setEditing({ ...editing, [pickerTarget]: asset.url });
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name}"?`}
        description="This removes the collection from Shop by Collection on the storefront."
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteCollection(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
