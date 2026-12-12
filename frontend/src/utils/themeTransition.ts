import { flushSync } from 'react-dom';
import { isDarkColor } from '../admin/utils/themeUtils';

let activeCleanup: (() => void) | null = null;

/**
 * Switches theme state wrapped in a center-out Radial Grid Mosaic Wave:
 * 1) Luxury 3D tiles bloom outward from the exact middle of the screen to cover the canvas.
 * 2) Theme switches cleanly behind the opaque mosaic.
 * 3) Tiles flip open symmetrically from the center tile outward to unveil the new theme.
 */
export function runThemeCurtainTransition(applyThemeSwitch: () => void): void {
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion || typeof document === 'undefined') {
    applyThemeSwitch();
    return;
  }

  // Cancel any in-flight mosaic if the user clicks again rapidly
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  const currentBg = getComputedStyle(document.documentElement)
    .getPropertyValue('--color-background')
    .trim();
  const goingDark = !isDarkColor(currentBg || '#EAE1D5');

  const W = window.innerWidth;
  // Odd column and row counts create a single dead-center origin tile
  const cols = W >= 1024 ? 9 : W >= 640 ? 7 : 5;
  const rows = W >= 1024 ? 5 : W >= 640 ? 7 : 7;
  const midC = (cols - 1) / 2;
  const midR = (rows - 1) / 2;

  const overlay = document.createElement('div');
  overlay.setAttribute('aria-hidden', 'true');
  Object.assign(overlay.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '2147483647',
    pointerEvents: 'none',
    display: 'grid',
    gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
    gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
    perspective: '1200px',
    overflow: 'hidden',
  });

  const palette = goingDark
    ? {
        primary: '#1C1815',
        secondary: '#241F1B',
        border: 'rgba(201, 123, 92, 0.24)',
        glow: 'rgba(201, 123, 92, 0.28)',
      }
    : {
        primary: '#EAE1D5',
        secondary: '#F5F0E8',
        border: 'rgba(185, 107, 77, 0.26)',
        glow: 'rgba(185, 107, 77, 0.22)',
      };

  const tiles: { el: HTMLDivElement; dist: number; flipDir: number }[] = [];
  let maxDist = 0;

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const tile = document.createElement('div');
      const isAlt = (r + c) % 2 === 1;
      const dist = Math.hypot(c - midC, r - midR);
      if (dist > maxDist) maxDist = dist;
      const flipDir = c < midC ? -1 : 1;

      Object.assign(tile.style, {
        width: '100%',
        height: '100%',
        backgroundColor: isAlt ? palette.secondary : palette.primary,
        border: `0.5px solid ${palette.border}`,
        boxShadow: `inset 0 0 24px ${palette.glow}`,
        opacity: '0',
        transform: `scale(0.76) rotateY(${flipDir * 48}deg)`,
        backfaceVisibility: 'hidden',
        transformStyle: 'preserve-3d',
        willChange: 'transform, opacity',
      });

      overlay.appendChild(tile);
      tiles.push({ el: tile, dist, flipDir });
    }
  }

  document.body.appendChild(overlay);

  const coverStepMs = 68;
  const coverDurationMs = 300;
  const coverTotalMs = Math.ceil(maxDist * coverStepMs) + coverDurationMs;

  const uncoverStartMs = coverTotalMs + 45;
  const uncoverStepMs = 74;
  const uncoverDurationMs = 340;
  const totalCleanupMs = uncoverStartMs + Math.ceil(maxDist * uncoverStepMs) + uncoverDurationMs + 60;

  const coverAnimations: Animation[] = [];
  const uncoverAnimations: Animation[] = [];

  // Beat 1: Tiles ripple outward from the center tile to cover the screen
  tiles.forEach(({ el, dist, flipDir }) => {
    const anim = el.animate(
      [
        {
          opacity: 0,
          transform: `scale(0.76) rotateY(${flipDir * 48}deg)`,
        },
        {
          opacity: 1,
          transform: 'scale(1.01) rotateY(0deg)',
        },
      ],
      {
        duration: coverDurationMs,
        delay: dist * coverStepMs,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      },
    );
    coverAnimations.push(anim);
  });

  // Switch theme silently behind the opaque mosaic at midpoint, then open from the middle
  const swapTimer = window.setTimeout(() => {
    flushSync(() => {
      applyThemeSwitch();
    });

    // Beat 2: Tiles flip open from the dead-center outward to unveil the new theme
    tiles.forEach(({ el, dist, flipDir }) => {
      const anim = el.animate(
        [
          {
            opacity: 1,
            transform: 'scale(1.01) rotateY(0deg)',
          },
          {
            opacity: 0,
            transform: `scale(0.72) rotateY(${-flipDir * 62}deg)`,
          },
        ],
        {
          duration: uncoverDurationMs,
          delay: dist * uncoverStepMs,
          easing: 'cubic-bezier(0.32, 0.08, 0.24, 1)',
          fill: 'forwards',
        },
      );
      uncoverAnimations.push(anim);
    });
  }, uncoverStartMs - 18);

  const doneTimer = window.setTimeout(() => {
    overlay.remove();
    if (activeCleanup === cleanup) {
      activeCleanup = null;
    }
  }, totalCleanupMs);

  const cleanup = () => {
    window.clearTimeout(swapTimer);
    window.clearTimeout(doneTimer);
    coverAnimations.forEach((a) => a.cancel());
    uncoverAnimations.forEach((a) => a.cancel());
    overlay.remove();
  };

  activeCleanup = cleanup;
}
