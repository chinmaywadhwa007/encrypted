import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Plus } from 'lucide-react';
import { BEST_OF_PRODUCTS } from '../../data/products';
import { formatINR } from '../../utils/format';
import { useStore } from '../../context/StoreContext';
import { useCms } from '../../context/CmsContext';

function normalizeIndex(angle: number, count: number): number {
  const step = 360 / Math.max(1, count);
  const raw = Math.round(-angle / step);
  return ((raw % count) + count) % count;
}

export const ArmorRingCarousel: React.FC = React.memo(() => {
  const { addToCart, setQuickViewProduct } = useStore();
  const { publishedProducts } = useCms();

  const ringProducts = useMemo(() => {
    const featured = publishedProducts.filter((p) => p.featured);
    const source = featured.length >= 4 ? featured : publishedProducts;
    return (source.length > 0 ? source : BEST_OF_PRODUCTS).slice(0, 8);
  }, [publishedProducts]);

  const productCount = Math.max(1, ringProducts.length);
  const stepAngle = 360 / productCount;

  // Only React state needed for UI updates: activeIdx changes once every ~4s instead of 60x/sec
  const [activeIdx, setActiveIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [radius, setRadius] = useState(255);

  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const isVisibleRef = useRef(false);
  const activeIdxRef = useRef(0);
  const dragStartX = useRef(0);
  const dragStartRotation = useRef(0);
  const targetRotation = useRef<number | null>(null);
  const rotationRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const applyRotationTransform = useCallback(
    (deg: number) => {
      rotationRef.current = deg;
      if (stageRef.current) {
        stageRef.current.style.transform = `rotateX(-6deg) rotateZ(-2.5deg) rotateY(${deg}deg)`;
      }
      const nextIdx = normalizeIndex(deg, productCount);
      if (nextIdx !== activeIdxRef.current) {
        activeIdxRef.current = nextIdx;
        setActiveIdx(nextIdx);
      }
    },
    [productCount],
  );

  // Responsive 3D cylinder radius based on container width (throttled via ResizeObserver)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateRadius = (width: number) => {
      const next = width < 420 ? 158 : width < 600 ? 205 : width < 820 ? 248 : 280;
      setRadius((prev) => (prev === next ? prev : next));
    };

    updateRadius(el.clientWidth || 720);

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver((entries) => {
        const w = entries[0]?.contentRect.width;
        if (w) updateRadius(w);
      });
      ro.observe(el);
      return () => ro.disconnect();
    }

    const onResize = () => updateRadius(el.clientWidth || 720);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Pause 3D animation automatically whenever scrolled offscreen or tab is hidden
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (isVisibleRef.current && !document.hidden) {
        if (targetRotation.current !== null && !isDraggingRef.current) {
          const diff = targetRotation.current - rotationRef.current;
          if (Math.abs(diff) < 0.15) {
            applyRotationTransform(targetRotation.current);
            targetRotation.current = null;
          } else {
            applyRotationTransform(rotationRef.current + diff * Math.min(1, dt * 8));
          }
        } else if (isAutoPlaying && !isHoveredRef.current && !isDraggingRef.current) {
          // Smooth GPU-only rotation (~11 deg/sec) with zero per-frame React re-renders
          applyRotationTransform(rotationRef.current - dt * 11);
        }
      }

      if (isVisibleRef.current && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId && isVisibleRef.current && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        isVisibleRef.current = visible;
        if (visible) startLoop();
        else stopLoop();
      },
      { rootMargin: '120px 0px' },
    );
    io.observe(el);

    const handleVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      stopLoop();
      io.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isAutoPlaying, applyRotationTransform]);

  const activeProduct = ringProducts[activeIdx] ?? ringProducts[0];

  const spinToIndex = useCallback(
    (index: number) => {
      const current = rotationRef.current;
      const desiredMod = -index * stepAngle;
      let delta = (((desiredMod - current) % 360) + 540) % 360 - 180;
      if (delta < -180) delta += 360;
      targetRotation.current = current + delta;
    },
    [stepAngle],
  );

  const stepBy = useCallback(
    (dir: 1 | -1) => {
      const nextIdx = (activeIdxRef.current + dir + productCount) % productCount;
      spinToIndex(nextIdx);
    },
    [productCount, spinToIndex],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    setIsDragging(true);
    targetRotation.current = null;
    dragStartX.current = e.clientX;
    dragStartRotation.current = rotationRef.current;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartX.current;
    applyRotationTransform(dragStartRotation.current + dx * 0.35);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const cardWidth = radius < 180 ? 104 : radius < 230 ? 128 : 148;
  const cardHeight = Math.round(cardWidth * 1.34);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
      style={{
        backgroundColor: '#050505',
        color: '#F5F0E8',
      }}
      className="relative w-full h-full min-h-[820px] lg:min-h-[900px] overflow-hidden flex flex-col justify-between px-6 sm:px-10 py-7 sm:py-9 select-none"
    >
      {/* Full-Section Seamless Editorial Puffer Background (Spans Full Height Top-to-Bottom) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#050505]"
      >
        {/* Mobile: full-bleed cover anchored slightly up so portrait stays visible */}
        <img
          src="/images/prod-puffer-jacket.jpg"
          alt=""
          loading="lazy"
          decoding="async"
          className="sm:hidden w-full h-full object-cover object-[50%_18%] brightness-[1.08]"
        />

        {/* Tablet & Desktop: full-section height portrait seamlessly blended on right so headline (left) & 3D ring (lower) never block the model's face */}
        <img
          src="/images/prod-puffer-jacket.jpg"
          alt=""
          loading="lazy"
          decoding="async"
          className="hidden sm:block absolute right-0 -top-[9%] h-[109%] w-auto max-w-none brightness-[1.08]"
          style={{
            maskImage: 'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.85) 16%, #000 30%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.85) 16%, #000 30%)',
          }}
        />

        {/* Gentle bottom-only readability scrim under the DROP 01 controls */}
        <div
          className="absolute inset-x-0 bottom-0 h-[28%]"
          style={{
            background:
              'linear-gradient(to top, rgba(5,5,5,0.92) 0%, rgba(5,5,5,0.52) 55%, rgba(5,5,5,0) 100%)',
          }}
        />
      </div>

      {/* Architectural Corner Viewfinder Brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-5 left-5 z-20 w-3.5 h-3.5 border-t border-l border-[#EAE1D5]/40"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-5 right-5 z-20 w-3.5 h-3.5 border-t border-r border-[#EAE1D5]/40"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 left-5 z-20 w-3.5 h-3.5 border-b border-l border-[#EAE1D5]/40"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 right-5 z-20 w-3.5 h-3.5 border-b border-r border-[#EAE1D5]/40"
      />

      {/* Top Meta Row + Left-Aligned Monumental Headline (Model Stands Unobstructed on Right) */}
      <div className="relative z-20 flex flex-col">
        <div className="flex items-start justify-between gap-4">
          <div
            style={{ color: 'var(--color-accent)' }}
            className="flex items-center gap-2.5 text-[9px] font-medium tracking-[0.26em] uppercase"
          >
            <span
              style={{ backgroundColor: 'var(--color-accent)' }}
              className="inline-block w-1.5 h-1.5"
            />
            <span>ENCRIPTED STUDIO / 360° ARCHIVE</span>
          </div>
          <div
            style={{ color: 'var(--color-tertiary)' }}
            className="text-right text-[9px] tracking-[0.22em] uppercase leading-relaxed"
          >
            <p>BUILT FOR COLD.</p>
            <p>MADE FOR THE CITY.</p>
          </div>
        </div>

        <div className="mt-6 sm:mt-8 max-w-[330px] xl:max-w-[390px] text-left">
          <h3 className="font-sans-clean font-extrabold uppercase tracking-[-0.04em] text-[clamp(2rem,3.4vw,3.25rem)] leading-[0.9] text-[#F5F0E8] select-none">
            WE BUILD
            <br />
            ARMOR FOR
            <br />
            EVERY WINTER.
          </h3>

          <p className="mt-3.5 max-w-[280px] text-[9px] tracking-[0.18em] uppercase text-[#EAE1D5]/75 leading-relaxed">
            DESIGNED FOR THE COLDEST DAYS — DRAG OR SELECT ANY GARMENT IN THE RING TO INSPECT.
          </p>
        </div>
      </div>

      {/* Lower Foreground: 3D Cylindrical Rotating Product Ring Seated Cleanly Below Model's Face */}
      <div className="relative z-10 mt-auto pt-14 sm:pt-16 lg:pt-20 flex flex-col items-center justify-center">
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label="3D rotating winter product carousel"
          className={`relative w-full flex items-center justify-center touch-pan-y ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{
            height: `${cardHeight + 44}px`,
            perspective: '1150px',
            perspectiveOrigin: '50% 45%',
          }}
        >
          <div
            ref={stageRef}
            className="relative"
            style={{
              width: `${cardWidth}px`,
              height: `${cardHeight}px`,
              transformStyle: 'preserve-3d',
              willChange: 'transform',
              transform: `rotateX(-6deg) rotateZ(-2.5deg) rotateY(${rotationRef.current}deg)`,
            }}
          >
            {ringProducts.map((product, i) => {
              const itemAngle = i * stepAngle;
              const isFront = i === activeIdx;
              return (
                <div
                  key={product.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isFront) {
                      setQuickViewProduct(product);
                    } else {
                      spinToIndex(i);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (isFront) setQuickViewProduct(product);
                      else spinToIndex(i);
                    }
                  }}
                  aria-label={`${product.name} — ${formatINR(product.price)}`}
                  className={`group absolute inset-0 overflow-hidden bg-[#26201B] border transition-colors duration-300 cursor-pointer ${
                    isFront
                      ? 'border-[#B96B4D] shadow-[0_20px_40px_rgba(24,18,14,0.55)]'
                      : 'border-[#EAE1D5]/20 hover:border-[#EAE1D5]/55'
                  }`}
                  style={{
                    transform: `rotateY(${itemAngle}deg) translateZ(${radius}px)`,
                    backfaceVisibility: 'visible',
                  }}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Subtle warm espresso gradient footer inside each rotating card */}
                  <div
                    className="absolute inset-x-0 bottom-0 p-2.5 flex flex-col justify-end"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(48,41,35,0.92) 0%, rgba(48,41,35,0.42) 60%, rgba(48,41,35,0) 100%)',
                    }}
                  >
                    <p className="text-[9px] font-medium tracking-[0.12em] uppercase text-[#F5F0E8] truncate">
                      {product.name}
                    </p>
                    <p className="text-[10px] text-[#EAE1D5]/85 mt-0.5">
                      {formatINR(product.price)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Editorial Control & Live Featured Garment Bar */}
      <div className="relative z-20 mt-4 pt-5 border-t border-[#EAE1D5]/16 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        {/* Bottom Left: DROP 01 + Active Product + Mini Thumbnail Strip */}
        <div className="space-y-3.5">
          <div>
            <p className="font-sans-clean font-bold uppercase tracking-[-0.02em] text-xl sm:text-2xl leading-[0.95] text-[#F5F0E8]">
              DROP 01:
              <br />
              SHOP THE ARMOR
            </p>
          </div>

          {/* Active Garment Spotlight Pill */}
          <div className="flex items-center gap-3 bg-[#3C332B]/70 border border-[#EAE1D5]/18 px-3.5 py-2.5 max-w-sm">
            <Link
              to={`/product/${activeProduct.slug}`}
              className="flex-1 min-w-0 hover:opacity-80 transition-opacity"
            >
              <p
                style={{ color: 'var(--color-accent)' }}
                className="text-[8px] font-semibold tracking-[0.24em] uppercase"
              >
                ACTIVE PIECE — 0{activeIdx + 1} / 0{ringProducts.length}
              </p>
              <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#F5F0E8] truncate mt-0.5">
                {activeProduct.name} — {formatINR(activeProduct.price)}
              </p>
            </Link>
            <button
              type="button"
              onClick={(e) =>
                addToCart(
                  activeProduct,
                  activeProduct.sizes[Math.min(2, activeProduct.sizes.length - 1)],
                  activeProduct.colors[0],
                  false,
                  e.currentTarget,
                )
              }
              aria-label={`Quick add ${activeProduct.name} to bag`}
              style={{
                backgroundColor: 'var(--color-accent)',
                color: '#F5F0E8',
              }}
              className="w-8 h-8 hover:opacity-90 flex items-center justify-center shrink-0 transition-opacity cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={1.8} />
            </button>
          </div>

          {/* Mini Thumbnail Selector Strip */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {ringProducts.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => spinToIndex(idx)}
                aria-label={`Rotate to ${p.name}`}
                className={`w-8 h-8 overflow-hidden border transition-transform transition-opacity cursor-pointer ${
                  idx === activeIdx
                    ? 'border-[#B96B4D] opacity-100 scale-105'
                    : 'border-white/20 opacity-55 hover:opacity-90'
                }`}
              >
                <img
                  src={p.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Right: Rotation Controls + White CTA Button */}
        <div className="flex flex-col sm:items-end gap-3.5 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => stepBy(-1)}
              aria-label="Rotate previous"
              className="w-8 h-8 border border-[#EAE1D5]/25 text-[#F5F0E8] hover:bg-[#F5F0E8] hover:text-[#302923] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => setIsAutoPlaying((prev) => !prev)}
              aria-label={isAutoPlaying ? 'Pause rotation' : 'Resume rotation'}
              className="w-8 h-8 border border-[#EAE1D5]/25 text-[#F5F0E8] hover:bg-[#F5F0E8] hover:text-[#302923] flex items-center justify-center transition-colors cursor-pointer"
            >
              {isAutoPlaying ? (
                <Pause className="w-3.5 h-3.5" strokeWidth={1.6} />
              ) : (
                <Play className="w-3.5 h-3.5" strokeWidth={1.6} />
              )}
            </button>
            <button
              type="button"
              onClick={() => stepBy(1)}
              aria-label="Rotate next"
              className="w-8 h-8 border border-[#EAE1D5]/25 text-[#F5F0E8] hover:bg-[#F5F0E8] hover:text-[#302923] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.6} />
            </button>
          </div>

          <Link
            to="/shop"
            className="group inline-flex items-center justify-center gap-2.5 bg-[#F5F0E8] text-[#302923] px-6 py-3 text-[10px] font-semibold tracking-[0.22em] uppercase hover:bg-[#EAE1D5] transition-colors"
          >
            <span>VIEW FULL COLLECTION</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.6}
            />
          </Link>

          <p className="text-[8px] tracking-[0.18em] uppercase text-[#B8A18B]/85 sm:text-right max-w-[230px] leading-relaxed">
            THIS SEASON&apos;S RANGE SPANS THE CUTS OF THE SAME CORE SILHOUETTE —
            CHOOSE YOUR ARMOR.
          </p>
        </div>
      </div>
    </div>
  );
});
ArmorRingCarousel.displayName = 'ArmorRingCarousel';
