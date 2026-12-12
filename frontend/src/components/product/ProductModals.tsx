import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Ruler } from 'lucide-react';
import { EscCloseButton } from './EscCloseButton';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  fitNote: string;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({
  isOpen,
  onClose,
  fitNote,
}) => {
  const rows = [
    { size: 'XS', chest: '34 – 36"', waist: '28 – 30"', length: '26.5"', shoulder: '18.0"' },
    { size: 'S', chest: '36 – 38"', waist: '30 – 32"', length: '27.5"', shoulder: '18.8"' },
    { size: 'M', chest: '38 – 40"', waist: '32 – 34"', length: '28.5"', shoulder: '19.6"' },
    { size: 'L', chest: '40 – 42"', waist: '34 – 36"', length: '29.5"', shoulder: '20.4"' },
    { size: 'XL', chest: '42 – 44"', waist: '36 – 38"', length: '30.5"', shoulder: '21.2"' },
    { size: 'XXL', chest: '44 – 46"', waist: '38 – 40"', length: '31.5"', shoulder: '22.0"' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#111111]/65 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            style={{
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-text)',
              borderColor: 'var(--color-border)',
              borderRadius: 'var(--radius-card)',
            }}
            className="relative z-10 w-full max-w-xl border p-7 sm:p-9 shadow-[0_32px_80px_rgba(0,0,0,0.28)]"
          >
            <div className="absolute top-5 right-5">
              <EscCloseButton
                onClose={onClose}
                enabled={isOpen}
                variant="light"
                label="Close size guide"
              />
            </div>

            <div
              style={{ color: 'var(--color-accent)' }}
              className="flex items-center gap-2 text-[10px] tracking-[0.26em] uppercase"
            >
              <Ruler className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>ENCRIPTED STUDIO FIT CHART</span>
            </div>
            <h3 style={{ color: 'var(--color-heading)' }} className="font-editorial text-3xl mt-2">
              Size &amp; Measurement Guide
            </h3>
            <p style={{ color: 'var(--color-text-muted)' }} className="text-[13px] mt-2 leading-relaxed">
              {fitNote}
            </p>

            <div
              style={{ borderColor: 'var(--color-border)' }}
              className="mt-6 overflow-x-auto border"
            >
              <table className="w-full text-left border-collapse text-[12px]">
                <thead>
                  <tr
                    style={{
                      backgroundColor: 'var(--color-surface-alt)',
                      borderBottomColor: 'var(--color-border)',
                      color: 'var(--color-heading)',
                    }}
                    className="border-b text-[10px] tracking-[0.18em] uppercase"
                  >
                    <th className="py-3 px-4 font-semibold">Size</th>
                    <th className="py-3 px-4 font-semibold">Chest</th>
                    <th className="py-3 px-4 font-semibold">Waist</th>
                    <th className="py-3 px-4 font-semibold">Length</th>
                    <th className="py-3 px-4 font-semibold">Shoulder</th>
                  </tr>
                </thead>
                <tbody style={{ borderColor: 'var(--color-border)' }} className="divide-y">
                  {rows.map((row) => (
                    <tr key={row.size} style={{ borderColor: 'var(--color-border)' }}>
                      <td style={{ color: 'var(--color-heading)' }} className="py-2.5 px-4 font-semibold">
                        {row.size}
                      </td>
                      <td className="py-2.5 px-4">{row.chest}</td>
                      <td className="py-2.5 px-4">{row.waist}</td>
                      <td className="py-2.5 px-4">{row.length}</td>
                      <td className="py-2.5 px-4">{row.shoulder}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p style={{ color: 'var(--color-text-muted)' }} className="mt-4 text-[11px]">
              All garment measurements are listed in inches. Need tailored assistance?
              Contact our studio concierge for exact garment specs.
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface ImageLightboxProps {
  images: string[];
  activeIndex: number;
  productName: string;
  isOpen: boolean;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export const ImageLightbox: React.FC<ImageLightboxProps> = ({
  images,
  activeIndex,
  productName,
  isOpen,
  onClose,
  onChangeIndex,
}) => {
  const handlePrev = () => {
    onChangeIndex((activeIndex - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    onChangeIndex((activeIndex + 1) % images.length);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#111111]/90 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="relative z-10 w-full max-w-4xl flex flex-col items-center"
          >
            <div className="w-full flex items-center justify-between text-[#F5F0E8] mb-4">
              <p className="text-[11px] tracking-[0.22em] uppercase text-[#EAE1D5]">
                {productName} — 0{activeIndex + 1} / 0{images.length}
              </p>
              <EscCloseButton
                onClose={onClose}
                enabled={isOpen}
                variant="dark"
                label="Close zoom preview"
              />
            </div>

            <div className="relative w-full max-h-[78vh] aspect-[3/4] sm:aspect-[4/3] bg-[#1A1A1A] border border-white/15 flex items-center justify-center overflow-hidden">
              <img
                src={images[activeIndex]}
                alt={`${productName} zoomed view ${activeIndex + 1}`}
                className="max-h-full max-w-full object-contain"
              />

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous image"
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#111111]/80 border border-white/20 text-[#F5F4F0] hover:bg-white hover:text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next image"
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#111111]/80 border border-white/20 text-[#F5F4F0] hover:bg-white hover:text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
                  </button>
                </>
              )}
            </div>

            <div className="mt-4 flex items-center gap-2.5">
              {images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => onChangeIndex(i)}
                  className={`w-12 h-16 overflow-hidden border transition-all cursor-pointer ${
                    i === activeIndex
                      ? 'border-[#FFFFFF] opacity-100'
                      : 'border-white/20 opacity-50 hover:opacity-85'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover object-top" />
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
