import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type {
  DesignPhilosophyCard,
  HomepageSection,
  PhilosophyCardLayout,
} from '../types/admin';
import {
  DEFAULT_DESIGN_PHILOSOPHY_CARDS,
  resolvePhilosophyCards,
} from '../utils/philosophyUtils';
import { pickReadableTextFor } from '../utils/themeUtils';
import { MediaPickerModal } from './MediaPickerModal';

interface DesignPhilosophyEditorProps {
  section: HomepageSection;
  onUpdateSection: (patch: Partial<HomepageSection>) => void;
}

const CARD_COLOR_PRESETS: { label: string; bg: string; text: string }[] = [
  { label: 'Muted Rust', bg: '#9E442F', text: '#F7F4EE' },
  { label: 'Obsidian', bg: '#141414', text: '#F5F4F0' },
  { label: 'Editorial Ivory', bg: '#F7F5F0', text: '#171717' },
  { label: 'Warm Taupe', bg: '#C8B9A6', text: '#1B1714' },
  { label: 'Espresso', bg: '#30271F', text: '#F5EDE3' },
];

const LAYOUT_OPTIONS: { value: PhilosophyCardLayout; label: string }[] = [
  { value: 'rust-editorial', label: 'Editorial Portrait + Monumental Numeral' },
  { value: 'swiss-process', label: 'Swiss Process Index + Monochrome Photo' },
  { value: 'ivory-gallery', label: 'Gallery Split + Spec Rules' },
  { value: 'taupe-details', label: 'Macro Texture + Craft Strip' },
  { value: 'typography-only', label: 'Typography Only (No Photo)' },
];

const CTA_LINK_PRESETS = [
  '/brand-story',
  '/lookbook',
  '/shop',
  '/collection/outerwear-edit',
  '/collection/knitwear-essentials',
  '/shop/women',
  '/shop/men',
];

export const DesignPhilosophyEditor: React.FC<DesignPhilosophyEditorProps> = ({
  section,
  onUpdateSection,
}) => {
  const { addMediaAsset } = useCms();
  const { currentUser } = useAdminAuth();

  const cards = resolvePhilosophyCards(section);
  const [expandedId, setExpandedId] = useState<string>(cards[0]?.id ?? '');
  const [pickerCardId, setPickerCardId] = useState<string | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTargetCardIdRef = useRef<string | null>(null);

  const commitCards = (nextCards: DesignPhilosophyCard[]) => {
    const renumbered = nextCards.map((c, idx) => ({
      ...c,
      number: String(idx + 1).padStart(2, '0'),
    }));
    onUpdateSection({ philosophyCards: renumbered });
  };

  const updateCard = (cardId: string, patch: Partial<DesignPhilosophyCard>) => {
    commitCards(cards.map((c) => (c.id === cardId ? { ...c, ...patch } : c)));
  };

  const moveCard = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= cards.length) return;
    const copy = [...cards];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    commitCards(copy);
  };

  const addCard = () => {
    const nextNum = String(cards.length + 1).padStart(2, '0');
    const newCard: DesignPhilosophyCard = {
      id: `phil-${Date.now().toString(36)}`,
      number: nextNum,
      tag: 'CRAFT',
      codeLabel: `${nextNum}.1 · ATELIER`,
      title: 'NEW EDITORIAL PILLAR.',
      description: 'Add your contemporary design statement and editorial perspective.',
      image: '/images/col-knitwear.jpg',
      layout: 'typography-only',
      backgroundColor: '#141414',
      textColor: '#F5F4F0',
      ctaLabel: 'DISCOVER MORE',
      ctaUrl: '/brand-story',
      enabled: true,
      rotationDeg: cards.length % 2 === 0 ? -2.4 : 2.4,
    };
    commitCards([...cards, newCard]);
    setExpandedId(newCard.id);
  };

  const removeCard = (cardId: string) => {
    if (cards.length <= 1) return;
    const next = cards.filter((c) => c.id !== cardId);
    commitCards(next);
    if (expandedId === cardId) {
      setExpandedId(next[0]?.id ?? '');
    }
  };

  const handleDirectUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = uploadTargetCardIdRef.current;
    if (!file || !targetId || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (!dataUrl) return;
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      addMediaAsset(
        {
          id: `med-phil-${Date.now().toString(36)}`,
          name: cleanName,
          url: dataUrl,
          folder: 'Editorial',
          alt: cleanName,
          dimensions: 'Custom Upload',
          sizeKB: Math.max(1, Math.round(file.size / 1024)),
          uploadedAt: new Date().toISOString().slice(0, 10),
        },
        currentUser?.name,
      );
      updateCard(targetId, { image: dataUrl });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*"
        onChange={handleDirectUpload}
        className="hidden"
      />
      <datalist id="philosophy-cta-links">
        {CTA_LINK_PRESETS.map((u) => (
          <option key={u} value={u} />
        ))}
      </datalist>

      {/* Section Copy Controls */}
      <div className="space-y-3">
        <div>
          <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
            Eyebrow Label
          </label>
          <input
            type="text"
            value={section.subtitle}
            onChange={(e) => onUpdateSection({ subtitle: e.target.value })}
            className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
          />
        </div>

        <div>
          <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
            Main Heading
          </label>
          <input
            type="text"
            value={section.heading}
            onChange={(e) => onUpdateSection({ heading: e.target.value })}
            className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[13px] font-medium text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
          />
        </div>

        <div>
          <label className="block text-[10px] font-semibold tracking-[0.18em] uppercase text-[#85817A] mb-1">
            Section Description
          </label>
          <textarea
            rows={2}
            value={section.description}
            onChange={(e) => onUpdateSection({ description: e.target.value })}
            className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-3 py-2 text-[12px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
          />
        </div>
      </div>

      {/* Editorial Floating Cards Manager */}
      <div className="pt-4 border-t border-[#E8E6E1] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#191919]">
              Floating Editorial Cards ({cards.filter((c) => c.enabled).length}/{cards.length} Active)
            </p>
            <p className="text-[11px] text-[#85817A]">
              Reorder, toggle, replace images, change colors, or edit copy per card.
            </p>
          </div>
          <button
            type="button"
            onClick={addCard}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#191919] text-[10px] font-medium tracking-[0.16em] uppercase text-[#191919] hover:bg-[#191919] hover:text-[#F5F4F0] cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>Add Card</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {cards.map((card, idx) => {
            const isOpen = expandedId === card.id;
            return (
              <div
                key={card.id}
                className={`border transition-colors ${
                  isOpen ? 'border-[#191919] bg-[#FFFFFF]' : 'border-[#E8E6E1] bg-[#F5F4F0]'
                } ${!card.enabled ? 'opacity-60' : ''}`}
              >
                {/* Accordion Header Row */}
                <div className="px-3 py-2.5 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? '' : card.id)}
                    className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <span
                      className="w-4 h-4 border border-black/20 shrink-0"
                      style={{ backgroundColor: card.backgroundColor }}
                    />
                    <span className="font-mono text-[10px] text-[#85817A] shrink-0">
                      {card.number}
                    </span>
                    <span className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#191919] truncate">
                      {card.tag} — {card.title}
                    </span>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveCard(idx, -1)}
                      title="Move card up"
                      className="p-1 bg-[#FFFFFF] border border-[#E8E6E1] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === cards.length - 1}
                      onClick={() => moveCard(idx, 1)}
                      title="Move card down"
                      className="p-1 bg-[#FFFFFF] border border-[#E8E6E1] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCard(card.id, { enabled: !card.enabled })}
                      title={card.enabled ? 'Disable card' : 'Enable card'}
                      className="p-1 bg-[#FFFFFF] border border-[#E8E6E1] text-[#191919] cursor-pointer"
                    >
                      {card.enabled ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    </button>
                    {cards.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCard(card.id)}
                        title="Delete card"
                        className="p-1 bg-[#FFFFFF] border border-[#E8E6E1] text-[#8A2C2C] cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? '' : card.id)}
                      aria-label="Toggle card details"
                      className="p-1 text-[#85817A] cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Expanded Card Editor Body */}
                {isOpen && (
                  <div className="px-3.5 pb-4 pt-3 border-t border-[#E8E6E1] space-y-3 bg-[#FFFFFF]">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[9.5px] font-semibold tracking-[0.16em] uppercase text-[#85817A] mb-1">
                          Card Tag
                        </label>
                        <input
                          type="text"
                          value={card.tag}
                          onChange={(e) => updateCard(card.id, { tag: e.target.value })}
                          className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-2.5 py-1.5 text-[12px] uppercase"
                        />
                      </div>
                      <div>
                        <label className="block text-[9.5px] font-semibold tracking-[0.16em] uppercase text-[#85817A] mb-1">
                          Technical Label
                        </label>
                        <input
                          type="text"
                          value={card.codeLabel}
                          onChange={(e) => updateCard(card.id, { codeLabel: e.target.value })}
                          className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-2.5 py-1.5 text-[11px] font-mono uppercase"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[9.5px] font-semibold tracking-[0.16em] uppercase text-[#85817A] mb-1">
                        Card Title
                      </label>
                      <input
                        type="text"
                        value={card.title}
                        onChange={(e) => updateCard(card.id, { title: e.target.value })}
                        className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-2.5 py-1.5 text-[12.5px] font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-[9.5px] font-semibold tracking-[0.16em] uppercase text-[#85817A] mb-1">
                        Card Description
                      </label>
                      <textarea
                        rows={2}
                        value={card.description}
                        onChange={(e) => updateCard(card.id, { description: e.target.value })}
                        className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-2.5 py-1.5 text-[12px]"
                      />
                    </div>

                    {/* Layout Style & Rotation */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[9.5px] font-semibold tracking-[0.16em] uppercase text-[#85817A] mb-1">
                          Card Layout
                        </label>
                        <select
                          value={card.layout}
                          onChange={(e) =>
                            updateCard(card.id, {
                              layout: e.target.value as PhilosophyCardLayout,
                            })
                          }
                          className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-2.5 py-1.5 text-[11.5px]"
                        >
                          {LAYOUT_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9.5px] font-semibold tracking-[0.16em] uppercase text-[#85817A] mb-1">
                          Desktop Tilt ({card.rotationDeg.toFixed(1)}°)
                        </label>
                        <input
                          type="range"
                          min={-5}
                          max={5}
                          step={0.2}
                          value={card.rotationDeg}
                          onChange={(e) =>
                            updateCard(card.id, { rotationDeg: Number(e.target.value) })
                          }
                          className="w-full accent-[#191919] mt-2 cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Background & Text Colors */}
                    <div className="space-y-2">
                      <label className="block text-[9.5px] font-semibold tracking-[0.16em] uppercase text-[#85817A]">
                        Card Background &amp; Ink Color
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {CARD_COLOR_PRESETS.map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() =>
                              updateCard(card.id, {
                                backgroundColor: preset.bg,
                                textColor: preset.text,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-2 py-1 border border-[#E8E6E1] hover:border-[#191919] text-[9.5px] uppercase tracking-[0.1em] cursor-pointer"
                          >
                            <span
                              className="w-3 h-3 border border-black/20"
                              style={{ backgroundColor: preset.bg }}
                            />
                            <span>{preset.label}</span>
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            aria-label="Card background color"
                            value={
                              /^#[0-9A-Fa-f]{6}$/.test(card.backgroundColor)
                                ? card.backgroundColor
                                : '#141414'
                            }
                            onChange={(e) => {
                              const bg = e.target.value;
                              updateCard(card.id, {
                                backgroundColor: bg,
                                textColor: pickReadableTextFor(bg),
                              });
                            }}
                            className="w-7 h-7 p-0.5 bg-[#FFFFFF] border border-[#E8E6E1] cursor-pointer shrink-0"
                          />
                          <input
                            type="text"
                            value={card.backgroundColor}
                            onChange={(e) =>
                              updateCard(card.id, { backgroundColor: e.target.value })
                            }
                            placeholder="#9E442F"
                            className="flex-1 min-w-0 bg-[#F5F4F0] border border-[#E8E6E1] px-2 py-1 text-[11px] font-mono uppercase"
                          />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            aria-label="Card text color"
                            value={
                              /^#[0-9A-Fa-f]{6}$/.test(card.textColor)
                                ? card.textColor
                                : '#F5F4F0'
                            }
                            onChange={(e) => updateCard(card.id, { textColor: e.target.value })}
                            className="w-7 h-7 p-0.5 bg-[#FFFFFF] border border-[#E8E6E1] cursor-pointer shrink-0"
                          />
                          <input
                            type="text"
                            value={card.textColor}
                            onChange={(e) => updateCard(card.id, { textColor: e.target.value })}
                            placeholder="#F7F4EE"
                            className="flex-1 min-w-0 bg-[#F5F4F0] border border-[#E8E6E1] px-2 py-1 text-[11px] font-mono uppercase"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Image Replacement (Upload + Library Picker) */}
                    {card.layout !== 'typography-only' && (
                      <div className="p-2.5 bg-[#F5F4F0] border border-[#E8E6E1] flex items-center gap-3">
                        {card.image ? (
                          <img
                            src={card.image}
                            alt={card.title}
                            className="w-14 h-16 object-cover object-top border border-[#E8E6E1] shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-16 bg-[#EAE7E0] border border-dashed border-[#85817A]/40 flex items-center justify-center text-[9px] text-[#85817A] shrink-0">
                            No img
                          </div>
                        )}
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <input
                            type="text"
                            value={card.image}
                            onChange={(e) => updateCard(card.id, { image: e.target.value })}
                            placeholder="/images/..."
                            className="w-full bg-[#FFFFFF] border border-[#E8E6E1] px-2 py-1 text-[10.5px] font-mono"
                          />
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                uploadTargetCardIdRef.current = card.id;
                                uploadInputRef.current?.click();
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FFFFFF] border border-[#E8E6E1] hover:border-[#191919] text-[9.5px] uppercase tracking-[0.14em] cursor-pointer"
                            >
                              <Upload className="w-3 h-3" />
                              <span>Upload</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setPickerCardId(card.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FFFFFF] border border-[#191919] text-[9.5px] uppercase tracking-[0.14em] cursor-pointer"
                            >
                              <ImageIcon className="w-3 h-3" />
                              <span>Library</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* CTA Label & Destination */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[9.5px] font-semibold tracking-[0.16em] uppercase text-[#85817A] mb-1">
                          CTA Label
                        </label>
                        <input
                          type="text"
                          value={card.ctaLabel}
                          onChange={(e) => updateCard(card.id, { ctaLabel: e.target.value })}
                          placeholder="DISCOVER MORE"
                          className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-2.5 py-1.5 text-[11.5px] uppercase"
                        />
                      </div>
                      <div>
                        <label className="block text-[9.5px] font-semibold tracking-[0.16em] uppercase text-[#85817A] mb-1">
                          CTA Destination
                        </label>
                        <input
                          type="text"
                          list="philosophy-cta-links"
                          value={card.ctaUrl}
                          onChange={(e) => updateCard(card.id, { ctaUrl: e.target.value })}
                          placeholder="/brand-story"
                          className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-2.5 py-1.5 text-[11px] font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => commitCards(structuredClone(DEFAULT_DESIGN_PHILOSOPHY_CARDS))}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E8E6E1] bg-[#FFFFFF] text-[9.5px] tracking-[0.16em] uppercase text-[#85817A] hover:text-[#191919] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset Default 4 Cards</span>
        </button>
      </div>

      <MediaPickerModal
        open={Boolean(pickerCardId)}
        title="Choose Card Editorial Image"
        onClose={() => setPickerCardId(null)}
        onSelect={(asset) => {
          if (pickerCardId) {
            updateCard(pickerCardId, { image: asset.url });
          }
          setPickerCardId(null);
        }}
      />
    </div>
  );
};
