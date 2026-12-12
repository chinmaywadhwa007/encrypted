import React, { useState } from 'react';
import { Edit2, Image as ImageIcon, Plus, Save } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { EditorialPageItem } from '../types/admin';
import { AccessDeniedPanel, AdminCard, AdminPageHeader, StatusBadge } from '../components/AdminUI';
import { MediaPickerModal } from '../components/MediaPickerModal';

export const AdminPagesEditorialPage: React.FC = () => {
  const { state, saveEditorialPage } = useCms();
  const { currentUser, can } = useAdminAuth();

  const [editing, setEditing] = useState<EditorialPageItem | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  if (!can('pages:manage')) {
    return <AccessDeniedPanel requiredRole="Content Manager / Admin" />;
  }

  const startNew = () => {
    setEditing({
      id: `ed-${Date.now()}`,
      slug: `story-${Date.now().toString().slice(-4)}`,
      title: '',
      category: 'Lookbook',
      excerpt: '',
      body: '',
      image: '/images/lookbook-duo.jpg',
      status: 'Draft',
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    saveEditorialPage(
      { ...editing, updatedAt: new Date().toISOString().slice(0, 10) },
      currentUser?.name,
    );
    setEditing(null);
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="WEBSITE MANAGEMENT"
        title="Pages & Editorial"
        description="Manage Winter 2026 lookbook entries, atelier stories, and client care editorial pages."
        actions={
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-2 bg-[#191919] text-[#F5F4F0] px-5 py-2.5 text-[10px] font-medium tracking-[0.2em] uppercase hover:bg-[#333333] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> New Editorial Entry
          </button>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 space-y-4">
          {state.editorialPages.map((page) => (
            <AdminCard key={page.id} className="p-4 flex items-center gap-4">
              <img
                src={page.image}
                alt={page.title}
                className="w-20 h-20 object-cover object-top bg-[#F5F4F0] border border-[#E8E6E1] shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-semibold tracking-[0.2em] uppercase text-[#A99B89]">
                    {page.category}
                  </span>
                  <StatusBadge status={page.status} />
                </div>
                <h3 className="text-[14px] font-medium text-[#191919] mt-1 truncate">
                  {page.title}
                </h3>
                <p className="text-[12px] text-[#85817A] line-clamp-2 mt-0.5">{page.excerpt}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditing({ ...page })}
                className="p-2 border border-[#E8E6E1] hover:border-[#191919] cursor-pointer shrink-0"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </AdminCard>
          ))}
        </div>

        <div className="xl:col-span-5">
          {editing ? (
            <AdminCard className="p-6">
              <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919] pb-3 border-b border-[#E8E6E1]">
                Editorial Entry Editor
              </h2>
              <form onSubmit={handleSave} className="mt-4 space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[13px]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                      Type
                    </label>
                    <select
                      value={editing.category}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          category: e.target.value as EditorialPageItem['category'],
                        })
                      }
                      className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px]"
                    >
                      <option value="Lookbook">Lookbook</option>
                      <option value="Story">Story</option>
                      <option value="Client Care">Client Care</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                      Status
                    </label>
                    <select
                      value={editing.status}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          status: e.target.value as EditorialPageItem['status'],
                        })
                      }
                      className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px]"
                    >
                      <option value="Published">Published</option>
                      <option value="Draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div>
                  <img
                    src={editing.image}
                    alt={editing.title}
                    className="w-full h-36 object-cover object-top border border-[#E8E6E1] mb-2"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className="w-full py-2 border border-[#191919] text-[10px] tracking-[0.18em] uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" /> Select Editorial Photograph
                  </button>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                    Editorial Caption / Excerpt
                  </label>
                  <textarea
                    rows={3}
                    value={editing.excerpt}
                    onChange={(e) =>
                      setEditing({ ...editing, excerpt: e.target.value, body: e.target.value })
                    }
                    className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[13px]"
                  />
                </div>
                <div className="flex gap-2.5">
                  <button
                    type="submit"
                    className="flex-1 bg-[#191919] text-[#F5F4F0] py-3 text-[11px] font-medium tracking-[0.2em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Entry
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
              <p className="font-editorial text-2xl text-[#191919]">Editorial CMS</p>
              <p className="text-[13px] mt-2">
                Select any entry on the left to update Lookbook photography and copy.
              </p>
            </AdminCard>
          )}
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        title="Select Editorial Photograph"
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => {
          if (editing) setEditing({ ...editing, image: asset.url });
        }}
      />
    </div>
  );
};
