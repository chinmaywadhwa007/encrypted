import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Copy,
  ExternalLink,
  Image as ImageIcon,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { CollectionSlug } from '../../types/store';
import type { AdminProduct, ProductMediaItem, ProductVariant } from '../types/admin';
import { AccessDeniedPanel, AdminCard, AdminPageHeader } from '../components/AdminUI';
import { MediaPickerModal } from '../components/MediaPickerModal';

const safeNumber = (fallback = 0) =>
  (v: unknown) => {
    if (v === '' || v === null || v === undefined) return fallback;
    const n = Number(v);
    return Number.isNaN(n) ? fallback : n;
  };

const productSchema = z.object({
  name: z.string().trim().min(2, 'Product name must be at least 2 characters'),
  slug: z.string().trim().min(2, 'URL slug is required'),
  sku: z.string().trim().min(2, 'SKU is required'),
  subtitle: z.string().trim().min(2, 'Short description is required'),
  description: z.string().trim().min(5, 'Full description must be at least 5 characters'),
  brand: z.string().trim().min(1, 'Brand is required'),
  department: z.string().min(1, 'Category is required'),
  badge: z.string(),
  regularPrice: z.number().min(1, 'Regular price must be greater than ₹0'),
  salePrice: z.number().min(0, 'Sale price cannot be negative'),
  costPrice: z.number().min(0, 'Cost price cannot be negative'),
  taxRate: z.number().min(0).max(50, 'Tax rate must be between 0% and 50%'),
  rating: z.number().min(1, 'Rating must be between 1.0 and 5.0').max(5),
  reviewCount: z.number().int().min(0, 'Review count cannot be negative'),
  material: z.string().trim().min(2, 'Material composition is required'),
  fabricDetails: z.string().trim().min(2, 'Fabric details are required'),
  care: z.string().trim().min(2, 'Care instructions are required'),
  fitNote: z.string().trim().min(2, 'Studio fit note is required'),
  weightGrams: z.number().min(1, 'Weight must be at least 1g'),
  tagsText: z.string(),
  featured: z.boolean(),
  isBestseller: z.boolean(),
  isNewArrival: z.boolean(),
  status: z.enum(['Draft', 'Published', 'Archived']),
});

type ProductFormValues = z.infer<typeof productSchema>;

const PRESET_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '4-5Y', '6-7Y', '8-9Y', '10-11Y', 'ONE SIZE'];

const PRESET_COLORS = [
  { name: 'Obsidian Black', hex: '#111111' },
  { name: 'Charcoal', hex: '#333333' },
  { name: 'Stone Taupe', hex: '#B4A99A' },
  { name: 'Warm Ivory', hex: '#EAE7E0' },
  { name: 'Espresso Brown', hex: '#4B382A' },
  { name: 'Slate Gray', hex: '#5A5E63' },
];

export const AdminProductEditorPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { state, saveProduct, addMediaAsset, notifyAdmin } = useCms();
  const { currentUser, can } = useAdminAuth();

  const existing = id ? state.products.find((p) => p.id === id) : undefined;
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedCollections, setSelectedCollections] = useState<CollectionSlug[]>(
    existing?.collections ?? ['outerwear-edit'],
  );
  const [mediaItems, setMediaItems] = useState<ProductMediaItem[]>(
    existing?.mediaItems ?? [
      { url: '/images/prod-wool-coat.jpg', alt: 'ENCRIPTED Winter Product' },
    ],
  );
  const [variants, setVariants] = useState<ProductVariant[]>(
    existing?.variants ?? [
      {
        id: `var-${Date.now()}-M`,
        sku: 'ENC-W26-NEW-OBS-M',
        size: 'M',
        color: PRESET_COLORS[0],
        stock: 15,
      },
      {
        id: `var-${Date.now()}-L`,
        sku: 'ENC-W26-NEW-OBS-L',
        size: 'L',
        color: PRESET_COLORS[0],
        stock: 12,
      },
    ],
  );
  const [detailBullets, setDetailBullets] = useState<string[]>(
    existing?.details && existing.details.length > 0
      ? existing.details
      : [
          'Relaxed contemporary winter silhouette',
          'Milled from traceable natural winter fibers',
          'Precision tonal interior construction',
        ],
  );
  const [newDetailText, setNewDetailText] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [replaceMediaIdx, setReplaceMediaIdx] = useState<number | null>(null);

  const buildDefaults = (prod?: AdminProduct): ProductFormValues => ({
    name: prod?.name ?? '',
    slug: prod?.slug ?? '',
    sku: prod?.sku ?? `ENC-W26-${String(state.products.length + 1).padStart(3, '0')}`,
    subtitle: prod?.subtitle ?? '',
    description: prod?.description ?? '',
    brand: prod?.brand ?? 'ENCRIPTED',
    department: prod?.department ?? state.categories[0]?.slug ?? 'men',
    badge: prod?.badge ?? '',
    regularPrice: prod?.originalPrice ?? prod?.price ?? 8990,
    salePrice: prod?.originalPrice ? prod.price : 0,
    costPrice: prod?.costPrice ?? 3600,
    taxRate: prod?.taxRate ?? state.settings.taxRatePercent,
    rating: prod?.rating ?? 4.9,
    reviewCount: prod?.reviewCount ?? 24,
    material: prod?.material ?? '100% Extra-Fine Merino Wool',
    fabricDetails: prod?.fabricDetails ?? 'Heavyweight brushed winter weave',
    care: prod?.care ?? 'Specialist dry clean or cold hand wash.',
    fitNote: prod?.fitNote ?? 'Relaxed contemporary winter fit.',
    weightGrams: prod?.weightGrams ?? 650,
    tagsText: prod?.tags.join(', ') ?? 'Winter 2026, Monochrome',
    featured: prod?.featured ?? true,
    isBestseller: prod?.isBestseller ?? false,
    isNewArrival: prod?.isNewArrival ?? true,
    status: prod?.status ?? 'Published',
  });

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: buildDefaults(existing),
  });

  // Re-sync editor state whenever navigating between different products
  useEffect(() => {
    reset(buildDefaults(existing));
    setSelectedCollections(existing?.collections ?? ['outerwear-edit']);
    setMediaItems(
      existing?.mediaItems ?? [
        { url: '/images/prod-wool-coat.jpg', alt: 'ENCRIPTED Winter Product' },
      ],
    );
    setVariants(
      existing?.variants ?? [
        {
          id: `var-${Date.now()}-M`,
          sku: 'ENC-W26-NEW-OBS-M',
          size: 'M',
          color: PRESET_COLORS[0],
          stock: 15,
        },
        {
          id: `var-${Date.now()}-L`,
          sku: 'ENC-W26-NEW-OBS-L',
          size: 'L',
          color: PRESET_COLORS[0],
          stock: 12,
        },
      ],
    );
    setDetailBullets(
      existing?.details && existing.details.length > 0
        ? existing.details
        : [
            'Relaxed contemporary winter silhouette',
            'Milled from traceable natural winter fibers',
            'Precision tonal interior construction',
          ],
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existing?.id]);

  if (!can('products:manage')) {
    return <AccessDeniedPanel requiredRole="Product / Admin" />;
  }

  const watchedSku = watch('sku');
  const watchedSlug = watch('slug');
  const errorMessages = Object.values(errors)
    .map((e) => e?.message)
    .filter((m): m is string => Boolean(m));

  const toggleCollection = (slug: CollectionSlug) => {
    setSelectedCollections((prev) =>
      prev.includes(slug)
        ? prev.length > 1
          ? prev.filter((s) => s !== slug)
          : prev
        : [...prev, slug],
    );
  };

  const moveMedia = (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= mediaItems.length) return;
    const copy = [...mediaItems];
    [copy[index], copy[nextIdx]] = [copy[nextIdx], copy[index]];
    setMediaItems(copy);
  };

  const handleDirectUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        if (!dataUrl) return;
        const cleanName = file.name.replace(/\.[^.]+$/, '');
        addMediaAsset(
          {
            id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            name: cleanName,
            url: dataUrl,
            folder: 'Products',
            alt: cleanName,
            dimensions: 'Custom Upload',
            sizeKB: Math.max(1, Math.round(file.size / 1024)),
            uploadedAt: new Date().toISOString().slice(0, 10),
          },
          currentUser?.name,
        );
        setMediaItems((prev) => [...prev, { url: dataUrl, alt: cleanName }]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const addVariantRow = () => {
    const nextSize = PRESET_SIZES[variants.length % 6];
    const color = variants[variants.length - 1]?.color ?? PRESET_COLORS[0];
    setVariants((prev) => [
      ...prev,
      {
        id: `var-${Date.now()}-${prev.length}`,
        sku: `${watchedSku || 'ENC'}-${color.name.slice(0, 3).toUpperCase()}-${nextSize}`,
        size: nextSize,
        color: { ...color },
        stock: 10,
      },
    ]);
  };

  const duplicateVariantRow = (idx: number) => {
    const row = variants[idx];
    if (!row) return;
    const clone: ProductVariant = {
      ...row,
      id: `var-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      sku: `${row.sku}-2`,
      color: { ...row.color },
    };
    setVariants((prev) => [...prev.slice(0, idx + 1), clone, ...prev.slice(idx + 1)]);
  };

  const addDetailBullet = () => {
    const cleaned = newDetailText.trim();
    if (!cleaned) return;
    setDetailBullets((prev) => [...prev, cleaned]);
    setNewDetailText('');
  };

  const moveDetailBullet = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= detailBullets.length) return;
    const copy = [...detailBullets];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setDetailBullets(copy);
  };

  const onSubmit = (values: ProductFormValues) => {
    const effectivePrice =
      values.salePrice && values.salePrice > 0 && values.salePrice < values.regularPrice
        ? values.salePrice
        : values.regularPrice;
    const originalPrice =
      values.salePrice && values.salePrice > 0 && values.salePrice < values.regularPrice
        ? values.regularPrice
        : undefined;

    const cleanVariants = variants.map((v) => ({
      ...v,
      size: v.size.trim() || 'M',
      sku: v.sku.trim() || `${values.sku.trim().toUpperCase()}-${v.size}`,
      color: {
        name: v.color.name.trim() || 'Obsidian Black',
        hex: v.color.hex || '#111111',
      },
    }));

    const uniqueSizes = Array.from(new Set(cleanVariants.map((v) => v.size)));
    const uniqueColors = Array.from(
      new Map(cleanVariants.map((v) => [v.color.name.toLowerCase(), v.color])).values(),
    );

    const cleanedDetails = detailBullets.map((d) => d.trim()).filter(Boolean);
    const trimmedBadge = values.badge.trim();
    const resolvedBadge =
      trimmedBadge ||
      (values.isNewArrival ? 'New Arrival' : values.isBestseller ? 'Bestseller' : undefined);

    const cleanMedia = mediaItems.filter((m) => m.url.trim().length > 0);
    const finalMedia =
      cleanMedia.length > 0
        ? cleanMedia
        : [{ url: '/images/prod-wool-coat.jpg', alt: values.name.trim() }];

    const payload: AdminProduct = {
      id: existing?.id ?? `enc-${Date.now().toString().slice(-5)}`,
      slug: values.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
      sku: values.sku.trim().toUpperCase(),
      name: values.name.trim(),
      subtitle: values.subtitle.trim(),
      description: values.description.trim(),
      brand: values.brand.trim(),
      department: values.department,
      collection: selectedCollections[0] ?? 'outerwear-edit',
      collections: selectedCollections,
      price: effectivePrice,
      originalPrice,
      costPrice: values.costPrice,
      taxRate: values.taxRate,
      image: finalMedia[0].url,
      gallery: finalMedia.map((m) => m.url),
      mediaItems: finalMedia,
      colors: uniqueColors.length > 0 ? uniqueColors : [PRESET_COLORS[0]],
      sizes: uniqueSizes.length > 0 ? uniqueSizes : ['M', 'L'],
      variants: cleanVariants,
      badge: resolvedBadge,
      featured: values.featured,
      isBestseller: values.isBestseller,
      isNewArrival: values.isNewArrival,
      rating: values.rating,
      reviewCount: values.reviewCount,
      details:
        cleanedDetails.length > 0
          ? cleanedDetails
          : [values.fitNote, values.fabricDetails, values.material],
      composition: values.material,
      material: values.material,
      fabricDetails: values.fabricDetails,
      care: values.care,
      fitNote: values.fitNote,
      weightGrams: values.weightGrams,
      tags: values.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      status: values.status,
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    saveProduct(payload, currentUser?.name);
    navigate('/admin/products');
  };

  const onInvalidSubmit = () => {
    notifyAdmin('Please fix the highlighted fields before saving', 'error');
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase text-[#85817A] hover:text-[#191919]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Products</span>
        </Link>

        {existing && (
          <a
            href={`/product/${watchedSlug || existing.slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#FFFFFF] border border-[#E8E6E1] text-[10px] font-medium tracking-[0.18em] uppercase text-[#191919] hover:border-[#191919]"
          >
            <span>View Live Page</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      <AdminPageHeader
        eyebrow={existing ? `EDIT PRODUCT · ${existing.sku}` : 'NEW CATALOG ENTRY'}
        title={existing ? existing.name : 'Create New Product'}
        description="Every field below — copy, pricing, media URLs, custom color swatches, sizes, variants, specifications, and badges — syncs live to the storefront."
        actions={
          <button
            type="button"
            onClick={handleSubmit(onSubmit, onInvalidSubmit)}
            className="inline-flex items-center gap-2 bg-[#191919] text-[#F5F4F0] px-5 py-2.5 text-[11px] font-medium tracking-[0.18em] uppercase hover:bg-[#333333] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{existing ? 'Save Changes' : 'Publish Product'}</span>
          </button>
        }
      />

      {errorMessages.length > 0 && (
        <div className="mb-6 p-4 bg-[#FBF2F2] border border-[#E5C5C5] flex items-start gap-3 text-[12px] text-[#8A2C2C]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold uppercase tracking-[0.14em] text-[10px]">
              Please fix before saving:
            </p>
            <ul className="mt-1 list-disc list-inside space-y-0.5">
              {errorMessages.map((msg, i) => (
                <li key={`${msg}-${i}`}>{msg}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit, onInvalidSubmit)}
        className="grid grid-cols-1 xl:grid-cols-12 gap-6"
      >
        {/* Left Main Form Column */}
        <div className="xl:col-span-8 space-y-6">
          {/* 1. Basic Info */}
          <AdminCard className="p-6 space-y-4">
            <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919] pb-3 border-b border-[#E8E6E1]">
              1. Basic Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Product Name *
                </label>
                <input
                  type="text"
                  {...register('name', {
                    onChange: (e) => {
                      if (!existing) {
                        const slugified = String(e.target.value)
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/^-|-$/g, '');
                        setValue('slug', slugified);
                      }
                    },
                  })}
                  placeholder="e.g. Sculpted Cashmere Overcoat"
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                />
                {errors.name && <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  URL Slug *
                </label>
                <input
                  type="text"
                  {...register('slug')}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] font-mono text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                />
                {errors.slug && <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.slug.message}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  SKU *
                </label>
                <input
                  type="text"
                  {...register('sku')}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] font-mono uppercase text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                />
                {errors.sku && <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.sku.message}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Brand *
                </label>
                <input
                  type="text"
                  {...register('brand')}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                />
                {errors.brand && <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.brand.message}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Category *
                </label>
                <select
                  {...register('department')}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                >
                  {state.categories.map((cat) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Short Description / Subtitle *
                </label>
                <input
                  type="text"
                  {...register('subtitle')}
                  placeholder="Double-faced Italian brushed wool"
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                />
                {errors.subtitle && <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.subtitle.message}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Full Description *
                </label>
                <textarea
                  rows={4}
                  {...register('description')}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                />
                {errors.description && (
                  <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.description.message}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-2">
                  Collections
                </label>
                <div className="flex flex-wrap gap-2">
                  {state.collections.map((col) => {
                    const slug = col.slug as CollectionSlug;
                    const active = selectedCollections.includes(slug);
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => toggleCollection(slug)}
                        className={`px-3 py-1.5 text-[10px] font-medium tracking-[0.16em] uppercase border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#191919] text-[#F5F4F0] border-[#191919]'
                            : 'bg-[#FFFFFF] text-[#85817A] border-[#E8E6E1] hover:border-[#191919]'
                        }`}
                      >
                        {col.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </AdminCard>

          {/* 2. Product Media (Editable URLs, Direct Upload, Library Picker, Reorder) */}
          <AdminCard className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E8E6E1]">
              <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919]">
                2. Product Media (First Image = Main Cover)
              </h2>
              <div className="flex items-center gap-2">
                <input
                  ref={uploadInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleDirectUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => uploadInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E8E6E1] text-[10px] font-medium tracking-[0.16em] uppercase text-[#191919] hover:border-[#191919] cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Image</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReplaceMediaIdx(null);
                    setPickerOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#191919] text-[10px] font-medium tracking-[0.18em] uppercase text-[#191919] hover:bg-[#191919] hover:text-[#F5F4F0] cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Add from Library</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {mediaItems.map((item, idx) => (
                <div
                  key={`media-${idx}`}
                  className="p-3 bg-[#F5F4F0] border border-[#E8E6E1] flex flex-col sm:flex-row sm:items-center gap-3"
                >
                  <img
                    src={item.url}
                    alt={item.alt}
                    className="w-16 h-20 object-cover object-top bg-[#EAE7E0] border border-[#E8E6E1] shrink-0"
                  />
                  <div className="flex-1 space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-semibold tracking-[0.2em] uppercase px-2 py-0.5 bg-[#191919] text-[#F5F4F0] shrink-0">
                        {idx === 0 ? 'Main Image' : `Gallery #${idx + 1}`}
                      </span>
                      <input
                        type="text"
                        value={item.url}
                        onChange={(e) =>
                          setMediaItems((prev) =>
                            prev.map((m, i) => (i === idx ? { ...m, url: e.target.value } : m)),
                          )
                        }
                        placeholder="/images/prod-..."
                        className="flex-1 min-w-0 bg-[#FFFFFF] border border-[#E8E6E1] px-2.5 py-1 text-[11px] font-mono text-[#191919] focus:outline-none focus:border-[#191919]"
                      />
                    </div>
                    <input
                      type="text"
                      value={item.alt}
                      onChange={(e) =>
                        setMediaItems((prev) =>
                          prev.map((m, i) => (i === idx ? { ...m, alt: e.target.value } : m)),
                        )
                      }
                      placeholder="Image alt text..."
                      className="w-full bg-[#FFFFFF] border border-[#E8E6E1] px-3 py-1.5 text-[12px] text-[#191919] focus:outline-none focus:border-[#191919]"
                    />
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveMedia(idx, -1)}
                      disabled={idx === 0}
                      title="Move up"
                      className="p-1.5 border border-[#E8E6E1] bg-[#FFFFFF] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveMedia(idx, 1)}
                      disabled={idx === mediaItems.length - 1}
                      title="Move down"
                      className="p-1.5 border border-[#E8E6E1] bg-[#FFFFFF] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReplaceMediaIdx(idx);
                        setPickerOpen(true);
                      }}
                      className="px-2.5 py-1.5 border border-[#E8E6E1] bg-[#FFFFFF] text-[10px] tracking-[0.14em] uppercase hover:border-[#191919] cursor-pointer"
                    >
                      Replace
                    </button>
                    {mediaItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setMediaItems((prev) => prev.filter((_, i) => i !== idx))
                        }
                        title="Remove image"
                        className="p-1.5 border border-[#E8E6E1] bg-[#FFFFFF] text-[#8A2C2C] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>

          {/* 3. Fully Editable Variants Matrix (Custom Sizes + Custom Color Picker & Name + SKU + Stock + Price Override) */}
          <AdminCard className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E8E6E1]">
              <div>
                <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919]">
                  3. Variants (Editable Sizes, Custom Color Swatches, SKU &amp; Stock)
                </h2>
                <p className="text-[11px] text-[#85817A] mt-0.5">
                  Pick any swatch color, rename colors, enter custom sizes, or override price per variant.
                </p>
              </div>
              <button
                type="button"
                onClick={addVariantRow}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#191919] text-[10px] font-medium tracking-[0.18em] uppercase text-[#191919] hover:bg-[#191919] hover:text-[#F5F4F0] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Variant</span>
              </button>
            </div>

            <datalist id="preset-variant-sizes">
              {PRESET_SIZES.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
            <datalist id="preset-variant-colors">
              {PRESET_COLORS.map((c) => (
                <option key={c.name} value={c.name} />
              ))}
            </datalist>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead>
                  <tr className="bg-[#F5F4F0] border-b border-[#E8E6E1] text-[10px] uppercase tracking-[0.16em] text-[#85817A]">
                    <th className="py-2.5 px-2.5">Size</th>
                    <th className="py-2.5 px-2.5">Color Swatch &amp; Name</th>
                    <th className="py-2.5 px-2.5">Variant SKU</th>
                    <th className="py-2.5 px-2.5">Stock</th>
                    <th className="py-2.5 px-2.5">Override ₹</th>
                    <th className="py-2.5 px-2 text-right">Row</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E6E1]">
                  {variants.map((v, idx) => (
                    <tr key={v.id}>
                      <td className="py-2 px-2.5">
                        <input
                          type="text"
                          list="preset-variant-sizes"
                          value={v.size}
                          onChange={(e) =>
                            setVariants((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, size: e.target.value } : row,
                              ),
                            )
                          }
                          className="w-20 bg-[#F5F4F0] border border-[#E8E6E1] px-2 py-1.5 text-[12px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                        />
                      </td>
                      <td className="py-2 px-2.5">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            aria-label={`Color swatch for ${v.sku}`}
                            value={/^#[0-9A-Fa-f]{6}$/.test(v.color.hex) ? v.color.hex : '#111111'}
                            onChange={(e) =>
                              setVariants((prev) =>
                                prev.map((row, i) =>
                                  i === idx
                                    ? { ...row, color: { ...row.color, hex: e.target.value } }
                                    : row,
                                ),
                              )
                            }
                            className="w-7 h-7 p-0.5 bg-[#FFFFFF] border border-[#E8E6E1] shrink-0 cursor-pointer"
                          />
                          <input
                            type="text"
                            list="preset-variant-colors"
                            value={v.color.name}
                            onChange={(e) => {
                              const nextName = e.target.value;
                              const presetMatch = PRESET_COLORS.find(
                                (c) => c.name.toLowerCase() === nextName.toLowerCase(),
                              );
                              setVariants((prev) =>
                                prev.map((row, i) =>
                                  i === idx
                                    ? {
                                        ...row,
                                        color: {
                                          name: nextName,
                                          hex: presetMatch ? presetMatch.hex : row.color.hex,
                                        },
                                      }
                                    : row,
                                ),
                              );
                            }}
                            placeholder="Color name"
                            className="w-32 bg-[#F5F4F0] border border-[#E8E6E1] px-2 py-1.5 text-[12px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                          />
                        </div>
                      </td>
                      <td className="py-2 px-2.5">
                        <input
                          type="text"
                          value={v.sku}
                          onChange={(e) =>
                            setVariants((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, sku: e.target.value } : row,
                              ),
                            )
                          }
                          className="w-36 bg-[#F5F4F0] border border-[#E8E6E1] px-2.5 py-1.5 font-mono text-[11px] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                        />
                      </td>
                      <td className="py-2 px-2.5">
                        <input
                          type="number"
                          min={0}
                          value={v.stock}
                          onChange={(e) =>
                            setVariants((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, stock: Number(e.target.value) || 0 } : row,
                              ),
                            )
                          }
                          className="w-18 bg-[#F5F4F0] border border-[#E8E6E1] px-2 py-1.5 text-[12px] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                        />
                      </td>
                      <td className="py-2 px-2.5">
                        <input
                          type="number"
                          min={0}
                          placeholder="Default"
                          value={v.priceOverride ?? ''}
                          onChange={(e) =>
                            setVariants((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? {
                                      ...row,
                                      priceOverride: e.target.value
                                        ? Number(e.target.value)
                                        : undefined,
                                    }
                                  : row,
                              ),
                            )
                          }
                          className="w-22 bg-[#F5F4F0] border border-[#E8E6E1] px-2 py-1.5 text-[12px] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                        />
                      </td>
                      <td className="py-2 px-2 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => duplicateVariantRow(idx)}
                          title="Duplicate variant"
                          className="text-[#85817A] hover:text-[#191919] p-1 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        {variants.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setVariants((prev) => prev.filter((_, i) => i !== idx))
                            }
                            title="Delete variant"
                            className="text-[#85817A] hover:text-[#8A2C2C] p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </AdminCard>

          {/* 4. Craft, Fabric Details & Product Page Highlight Bullets */}
          <AdminCard className="p-6 space-y-5">
            <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919] pb-3 border-b border-[#E8E6E1]">
              4. Material, Care, Specifications &amp; Highlights
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Material Composition *
                </label>
                <input
                  type="text"
                  {...register('material')}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                />
                {errors.material && <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.material.message}</p>}
              </div>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Fabric Details *
                </label>
                <input
                  type="text"
                  {...register('fabricDetails')}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                />
                {errors.fabricDetails && (
                  <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.fabricDetails.message}</p>
                )}
              </div>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Care Instructions *
                </label>
                <input
                  type="text"
                  {...register('care')}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                />
                {errors.care && <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.care.message}</p>}
              </div>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Weight (grams) *
                </label>
                <input
                  type="number"
                  {...register('weightGrams', { setValueAs: safeNumber(500) })}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                />
                {errors.weightGrams && (
                  <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.weightGrams.message}</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Studio Fit Note *
                </label>
                <input
                  type="text"
                  {...register('fitNote')}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                />
                {errors.fitNote && <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.fitNote.message}</p>}
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                  Search &amp; Filter Tags (comma-separated)
                </label>
                <input
                  type="text"
                  {...register('tagsText')}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                />
              </div>
            </div>

            {/* Editable Specification Bullet Points (shown in Product Detail Page "Details" tab) */}
            <div className="pt-4 border-t border-[#E8E6E1] space-y-3">
              <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A]">
                Garment Highlight Bullets (Product Detail Page)
              </label>

              <div className="space-y-2">
                {detailBullets.map((bullet, idx) => (
                  <div key={`detail-${idx}`} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={bullet}
                      onChange={(e) =>
                        setDetailBullets((prev) =>
                          prev.map((row, i) => (i === idx ? e.target.value : row)),
                        )
                      }
                      className="flex-1 bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                    />
                    <button
                      type="button"
                      onClick={() => moveDetailBullet(idx, -1)}
                      disabled={idx === 0}
                      className="p-2 border border-[#E8E6E1] bg-[#FFFFFF] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveDetailBullet(idx, 1)}
                      disabled={idx === detailBullets.length - 1}
                      className="p-2 border border-[#E8E6E1] bg-[#FFFFFF] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDetailBullets((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="p-2 border border-[#E8E6E1] bg-[#FFFFFF] text-[#8A2C2C] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newDetailText}
                  onChange={(e) => setNewDetailText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addDetailBullet();
                    }
                  }}
                  placeholder="Add a garment detail (e.g. Horn buttons & twin deep welt pockets)..."
                  className="flex-1 bg-[#FFFFFF] border border-[#E8E6E1] px-3 py-2 text-[12px] text-[#191919] focus:outline-none focus:border-[#191919]"
                />
                <button
                  type="button"
                  onClick={addDetailBullet}
                  className="px-4 py-2 border border-[#191919] text-[10px] font-medium tracking-[0.16em] uppercase text-[#191919] hover:bg-[#191919] hover:text-[#F5F4F0] cursor-pointer"
                >
                  Add Bullet
                </button>
              </div>
            </div>
          </AdminCard>
        </div>

        {/* Right Sidebar: Publishing, Badges, Pricing & Save */}
        <div className="xl:col-span-4 space-y-6">
          <AdminCard className="p-6 space-y-4">
            <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919] pb-3 border-b border-[#E8E6E1]">
              Publishing &amp; Merchandising
            </h2>

            <div>
              <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                Product Status
              </label>
              <select
                {...register('status')}
                className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] text-[#191919]"
              >
                <option value="Published">Published (Live on Storefront)</option>
                <option value="Draft">Draft (Hidden from Customers)</option>
                <option value="Archived">Archived</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1.5">
                Editorial Badge Label (Optional)
              </label>
              <input
                type="text"
                {...register('badge')}
                placeholder="e.g. Bestseller, Winter Armor, Limited Edit"
                className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2 text-[12px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                  Rating (1–5)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  {...register('rating', { setValueAs: safeNumber(4.9) })}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                  Review Count
                </label>
                <input
                  type="number"
                  min="0"
                  {...register('reviewCount', { setValueAs: safeNumber(0) })}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[13px]"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[#E8E6E1]">
              <label className="flex items-center justify-between text-[12px] text-[#191919] cursor-pointer">
                <span>Featured in Best of ENCRIPTED</span>
                <input type="checkbox" {...register('featured')} className="accent-[#191919] w-4 h-4" />
              </label>
              <label className="flex items-center justify-between text-[12px] text-[#191919] cursor-pointer">
                <span>Bestseller Flag</span>
                <input type="checkbox" {...register('isBestseller')} className="accent-[#191919] w-4 h-4" />
              </label>
              <label className="flex items-center justify-between text-[12px] text-[#191919] cursor-pointer">
                <span>New Arrival Flag</span>
                <input type="checkbox" {...register('isNewArrival')} className="accent-[#191919] w-4 h-4" />
              </label>
            </div>
          </AdminCard>

          <AdminCard className="p-6 space-y-4">
            <h2 className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#191919] pb-3 border-b border-[#E8E6E1]">
              Pricing &amp; GST (INR ₹)
            </h2>
            <div className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                  Regular Price (₹) *
                </label>
                <input
                  type="number"
                  {...register('regularPrice', { setValueAs: safeNumber(0) })}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                />
                {errors.regularPrice && (
                  <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.regularPrice.message}</p>
                )}
              </div>
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                  Sale Price (₹ — 0 for none)
                </label>
                <input
                  type="number"
                  {...register('salePrice', { setValueAs: safeNumber(0) })}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3.5 py-2.5 text-[13px] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                />
                {errors.salePrice && (
                  <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.salePrice.message}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                    Cost Price (₹)
                  </label>
                  <input
                    type="number"
                    {...register('costPrice', { setValueAs: safeNumber(0) })}
                    className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
                    GST Tax (%)
                  </label>
                  <input
                    type="number"
                    {...register('taxRate', { setValueAs: safeNumber(12) })}
                    className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[13px]"
                  />
                </div>
              </div>
            </div>
          </AdminCard>

          <button
            type="submit"
            className="w-full bg-[#191919] text-[#F5F4F0] py-4 text-[11px] font-semibold tracking-[0.22em] uppercase hover:bg-[#333333] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{existing ? 'Save Product Changes' : 'Create Product'}</span>
          </button>
        </div>
      </form>

      <MediaPickerModal
        open={pickerOpen}
        title={replaceMediaIdx !== null ? 'Replace Product Image' : 'Add Product Image'}
        onClose={() => {
          setPickerOpen(false);
          setReplaceMediaIdx(null);
        }}
        onSelect={(asset) => {
          if (replaceMediaIdx !== null) {
            setMediaItems((prev) =>
              prev.map((m, i) => (i === replaceMediaIdx ? { url: asset.url, alt: asset.alt } : m)),
            );
          } else {
            setMediaItems((prev) => [...prev, { url: asset.url, alt: asset.alt }]);
          }
          setPickerOpen(false);
          setReplaceMediaIdx(null);
        }}
      />
    </div>
  );
};
