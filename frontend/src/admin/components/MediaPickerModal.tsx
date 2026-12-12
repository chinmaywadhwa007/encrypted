import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Search, Upload, X } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import type { MediaAsset, MediaFolder } from '../types/admin';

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

interface MediaPickerModalProps {
  open: boolean;
  title?: string;
  selectedUrl?: string;
  onSelect: (asset: MediaAsset) => void;
  onClose: () => void;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  open,
  title = 'Select Image from Media Library',
  selectedUrl,
  onSelect,
  onClose,
}) => {
  const { state, addMediaAsset, notifyAdmin } = useCms();
  const [folder, setFolder] = useState<'All' | MediaFolder>('All');
  const [query, setQuery] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.media.filter((item) => {
      const folderOk = folder === 'All' || item.folder === folder;
      const queryOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.alt.toLowerCase().includes(q) ||
        item.folder.toLowerCase().includes(q);
      return folderOk && queryOk;
    });
  }, [state.media, folder, query]);

  const handleUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith('image/')) {
      notifyAdmin('Please select a valid image file (JPG, PNG, WEBP)', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notifyAdmin('Image must be smaller than 5 MB', 'error');
      return;
    }
    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const url = typeof reader.result === 'string' ? reader.result : '';
      const asset: MediaAsset = {
        id: `med-${Date.now()}`,
        name: file.name,
        url,
        folder: folder === 'All' ? 'Products' : folder,
        alt: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
        dimensions: 'Uploaded',
        sizeKB: Math.max(1, Math.round(file.size / 1024)),
        uploadedAt: new Date().toISOString().slice(0, 10),
      };
      addMediaAsset(asset);
      setUploading(false);
      onSelect(asset);
      onClose();
    };
    reader.readAsDataURL(file);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#171717]/65 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            className="relative z-10 w-full max-w-4xl max-h-[86vh] bg-[#FFFFFF] border border-[#E8E6E1] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-[#E8E6E1] flex items-center justify-between gap-4">
              <div>
                <p className="text-[9px] font-semibold tracking-[0.26em] uppercase text-[#A99B89]">
                  ENCRIPTED MEDIA LIBRARY
                </p>
                <h3 className="font-editorial text-2xl text-[#191919]">{title}</h3>
              </div>
              <div className="flex items-center gap-3">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleUpload(e.target.files)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-2 bg-[#191919] text-[#F5F4F0] px-4 py-2 text-[10px] font-medium tracking-[0.2em] uppercase hover:bg-[#333333] cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? 'Uploading...' : 'Upload New'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close media picker"
                  className="w-9 h-9 border border-[#E8E6E1] flex items-center justify-center text-[#191919] hover:border-[#191919] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="px-6 py-3.5 bg-[#F5F4F0] border-b border-[#E8E6E1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center flex-wrap gap-1.5">
                {FOLDERS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFolder(f)}
                    className={`px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] uppercase border transition-colors cursor-pointer ${
                      folder === f
                        ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                        : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1] hover:text-[#191919]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-56">
                <Search className="w-3.5 h-3.5 text-[#85817A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search assets..."
                  className="w-full bg-[#FFFFFF] border border-[#E8E6E1] pl-8 pr-3 py-1.5 text-[12px] text-[#191919] focus:outline-none focus:border-[#191919]"
                />
              </div>
            </div>

            {/* Grid */}
            <div className="flex-1 overflow-y-auto p-6">
              {filtered.length === 0 ? (
                <p className="py-16 text-center text-[13px] text-[#85817A]">
                  No media assets match your filter.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {filtered.map((asset) => {
                    const isSelected = selectedUrl === asset.url;
                    return (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => {
                          onSelect(asset);
                          onClose();
                        }}
                        className={`group text-left border transition-all cursor-pointer bg-[#F5F4F0] ${
                          isSelected
                            ? 'border-[#191919] ring-1 ring-[#191919]'
                            : 'border-[#E8E6E1] hover:border-[#191919]'
                        }`}
                      >
                        <div className="relative aspect-[3/4] overflow-hidden bg-[#EAE7E0]">
                          <img
                            src={asset.url}
                            alt={asset.alt}
                            loading="lazy"
                            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                          />
                          {isSelected && (
                            <span className="absolute top-2 right-2 w-6 h-6 bg-[#191919] text-[#F5F4F0] flex items-center justify-center">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </div>
                        <div className="p-2.5 bg-[#FFFFFF] border-t border-[#E8E6E1]">
                          <p className="text-[11px] font-medium text-[#191919] truncate">
                            {asset.name}
                          </p>
                          <p className="text-[10px] text-[#85817A] mt-0.5 truncate">
                            {asset.folder} · {asset.sizeKB} KB
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
