import React, { useMemo, useRef, useState } from 'react';
import { Grid, List, RefreshCw, Save, Search, Trash2, Upload } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { MediaAsset, MediaFolder } from '../types/admin';
import {
  AccessDeniedPanel,
  AdminCard,
  AdminPageHeader,
  ConfirmDialog,
} from '../components/AdminUI';

const FOLDERS: ('All' | MediaFolder)[] = [
  'All',
  'Homepage',
  'Hero Campaigns',
  'Categories',
  'Products',
  'Collections',
  'Editorial',
  'Logos',
];

export const AdminMediaLibraryPage: React.FC = () => {
  const { state, addMediaAsset, updateMediaAsset, deleteMediaAsset, notifyAdmin } = useCms();
  const { currentUser, can } = useAdminAuth();

  const [folder, setFolder] = useState<'All' | MediaFolder>('All');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selected, setSelected] = useState<MediaAsset | null>(state.media[0] ?? null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);

  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.media.filter((item) => {
      const folderOk = folder === 'All' || item.folder === folder;
      const qOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.alt.toLowerCase().includes(q) ||
        item.folder.toLowerCase().includes(q);
      return folderOk && qOk;
    });
  }, [state.media, folder, query]);

  if (!can('media:manage')) {
    return <AccessDeniedPanel requiredRole="Content Manager / Admin" />;
  }

  const handleMultiUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const validFiles = Array.from(files).filter((f) => {
      if (!f.type.startsWith('image/')) {
        notifyAdmin(`Skipped "${f.name}" — unsupported format`, 'error');
        return false;
      }
      if (f.size > 6 * 1024 * 1024) {
        notifyAdmin(`Skipped "${f.name}" — exceeds 6 MB limit`, 'error');
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;
    setUploadProgress(20);

    let completed = 0;
    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const url = typeof reader.result === 'string' ? reader.result : '';
        const img = new window.Image();
        img.onload = () => {
          const asset: MediaAsset = {
            id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            name: file.name,
            url,
            folder: folder === 'All' ? 'Products' : folder,
            alt: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
            dimensions: `${img.naturalWidth} × ${img.naturalHeight}`,
            sizeKB: Math.max(1, Math.round(file.size / 1024)),
            uploadedAt: new Date().toISOString().slice(0, 10),
          };
          addMediaAsset(asset, currentUser?.name);
          setSelected(asset);
          completed += 1;
          setUploadProgress(Math.round((completed / validFiles.length) * 100));
          if (completed === validFiles.length) {
            window.setTimeout(() => setUploadProgress(null), 700);
          }
        };
        img.src = url;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleReplaceImage = (files: FileList | null) => {
    if (!selected || !files || !files[0]) return;
    const file = files[0];
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = typeof reader.result === 'string' ? reader.result : '';
      const updated: MediaAsset = {
        ...selected,
        url,
        sizeKB: Math.max(1, Math.round(file.size / 1024)),
        uploadedAt: new Date().toISOString().slice(0, 10),
      };
      updateMediaAsset(updated);
      setSelected(updated);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="WEBSITE MANAGEMENT"
        title="Media Library"
        description="Centralized asset repository shared across Products, Categories, Collections, Homepage Builder, Campaigns, and Mega Menus."
        actions={
          <>
            <input
              ref={uploadInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleMultiUpload(e.target.files)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => uploadInputRef.current?.click()}
              className="inline-flex items-center gap-2 bg-[#191919] text-[#F5F4F0] px-5 py-2.5 text-[10px] font-medium tracking-[0.2em] uppercase hover:bg-[#333333] cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Images</span>
            </button>
          </>
        }
      />

      {/* Upload Progress */}
      {uploadProgress !== null && (
        <div className="mb-5 p-4 bg-[#FFFFFF] border border-[#E8E6E1]">
          <div className="flex justify-between text-[11px] uppercase tracking-[0.18em] text-[#191919] mb-2">
            <span>Processing Asset Upload</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="h-1.5 bg-[#F5F4F0]">
            <div
              className="h-full bg-[#191919] transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Toolbar */}
      <AdminCard className="p-4 mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {FOLDERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFolder(f)}
              className={`px-3 py-1.5 text-[10px] font-medium tracking-[0.14em] uppercase border transition-colors cursor-pointer ${
                folder === f
                  ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                  : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1] hover:text-[#191919]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-52">
            <Search className="w-3.5 h-3.5 text-[#85817A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search filename or alt..."
              className="w-full bg-[#F5F4F0] border border-[#E8E6E1] pl-8 pr-3 py-1.5 text-[12px] focus:outline-none focus:border-[#191919]"
            />
          </div>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            aria-label="Grid view"
            className={`p-2 border cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1]'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-label="List view"
            className={`p-2 border cursor-pointer ${
              viewMode === 'list'
                ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
          </button>
        </div>
      </AdminCard>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Assets Grid / List */}
        <div className="xl:col-span-8">
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filtered.map((asset) => {
                const isSel = selected?.id === asset.id;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => setSelected({ ...asset })}
                    className={`text-left border bg-[#FFFFFF] transition-all cursor-pointer ${
                      isSel
                        ? 'border-[#191919] ring-1 ring-[#191919]'
                        : 'border-[#E8E6E1] hover:border-[#191919]'
                    }`}
                  >
                    <div className="aspect-[3/4] bg-[#F5F4F0] overflow-hidden">
                      <img
                        src={asset.url}
                        alt={asset.alt}
                        loading="lazy"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="p-2.5 border-t border-[#E8E6E1]">
                      <p className="text-[11px] font-medium text-[#191919] truncate">
                        {asset.name}
                      </p>
                      <p className="text-[10px] text-[#85817A] truncate mt-0.5">
                        {asset.folder} · {asset.sizeKB} KB
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <AdminCard className="overflow-hidden">
              <table className="w-full text-left text-[12px]">
                <thead>
                  <tr className="bg-[#F5F4F0] border-b border-[#E8E6E1] text-[10px] uppercase tracking-[0.16em] text-[#85817A]">
                    <th className="py-3 px-4">Asset</th>
                    <th className="py-3 px-3">Folder</th>
                    <th className="py-3 px-3">Dimensions</th>
                    <th className="py-3 px-4 text-right">Size</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E6E1]">
                  {filtered.map((asset) => (
                    <tr
                      key={asset.id}
                      onClick={() => setSelected({ ...asset })}
                      className={`cursor-pointer ${
                        selected?.id === asset.id ? 'bg-[#F5F4F0]' : 'hover:bg-[#F5F4F0]/60'
                      }`}
                    >
                      <td className="py-2.5 px-4 flex items-center gap-3">
                        <img
                          src={asset.url}
                          alt={asset.alt}
                          className="w-9 h-11 object-cover object-top border border-[#E8E6E1]"
                        />
                        <span className="font-medium text-[#191919]">{asset.name}</span>
                      </td>
                      <td className="py-2.5 px-3 text-[#85817A]">{asset.folder}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#85817A]">
                        {asset.dimensions}
                      </td>
                      <td className="py-2.5 px-4 text-right text-[#191919]">{asset.sizeKB} KB</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </AdminCard>
          )}
        </div>

        {/* Right Asset Detail Inspector */}
        <div className="xl:col-span-4">
          {selected ? (
            <AdminCard className="p-6 sticky top-24 space-y-4">
              <div className="aspect-[4/3] bg-[#F5F4F0] border border-[#E8E6E1] overflow-hidden">
                <img
                  src={selected.url}
                  alt={selected.alt}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#F5F4F0] p-3 border border-[#E8E6E1]">
                <div>
                  <span className="block text-[9px] uppercase tracking-[0.18em] text-[#85817A]">
                    Dimensions
                  </span>
                  <span className="font-mono text-[#191919]">{selected.dimensions}</span>
                </div>
                <div>
                  <span className="block text-[9px] uppercase tracking-[0.18em] text-[#85817A]">
                    File Size
                  </span>
                  <span className="font-mono text-[#191919]">{selected.sizeKB} KB</span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                  Filename
                </label>
                <input
                  type="text"
                  value={selected.name}
                  onChange={(e) => setSelected({ ...selected, name: e.target.value })}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                  Folder
                </label>
                <select
                  value={selected.folder}
                  onChange={(e) =>
                    setSelected({ ...selected, folder: e.target.value as MediaFolder })
                  }
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px]"
                >
                  {FOLDERS.filter((f) => f !== 'All').map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                  Alt Text (SEO &amp; Accessibility)
                </label>
                <textarea
                  rows={2}
                  value={selected.alt}
                  onChange={(e) => setSelected({ ...selected, alt: e.target.value })}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px]"
                />
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => updateMediaAsset(selected)}
                  className="w-full bg-[#191919] text-[#F5F4F0] py-2.5 text-[10px] font-semibold tracking-[0.2em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Metadata
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    ref={replaceInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleReplaceImage(e.target.files)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => replaceInputRef.current?.click()}
                    className="py-2 border border-[#191919] text-[10px] tracking-[0.16em] uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selected)}
                    className="py-2 border border-[#E5C5C5] text-[#8A2C2C] text-[10px] tracking-[0.16em] uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            </AdminCard>
          ) : (
            <AdminCard className="p-8 text-center text-[#85817A]">
              Select any media file to inspect or edit metadata.
            </AdminCard>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name}"?`}
        description="Removing this asset removes it from the Media Library picker."
        confirmLabel="Delete Asset"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteMediaAsset(deleteTarget.id);
            if (selected?.id === deleteTarget.id) setSelected(null);
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
