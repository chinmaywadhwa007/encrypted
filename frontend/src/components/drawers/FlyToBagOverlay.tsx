import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const FlyToBagOverlay: React.FC = () => {
  const { flyItems } = useStore();

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[95] overflow-hidden"
    >
      <AnimatePresence>
        {flyItems.map((item) => {
          const midX = item.startX + (item.endX - item.startX) * 0.45;
          const peakY = Math.min(item.startY, item.endY) - 96;
          const isBag = item.target === 'bag';

          return (
            <motion.div
              key={item.id}
              initial={{
                x: item.startX - 30,
                y: item.startY - 38,
                scale: 0.72,
                opacity: 0,
                rotate: -6,
              }}
              animate={{
                x: [item.startX - 30, midX - 28, item.endX - 20, item.endX - 18],
                y: [item.startY - 38, peakY - 34, item.endY - 26, item.endY - 20],
                scale: [0.88, 1.05, 0.34, 0.16],
                opacity: [0.95, 1, 0.92, 0],
                rotate: [-6, 4, -2, 0],
              }}
              transition={{
                duration: 0.78,
                times: [0, 0.42, 0.86, 1],
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                backgroundColor: 'var(--color-primary)',
                borderColor: 'var(--color-surface)',
              }}
              className="fixed top-0 left-0 w-[60px] h-[76px] p-[2px] border shadow-[0_22px_42px_rgba(48,41,35,0.34)]"
            >
              <div
                style={{ backgroundColor: 'var(--color-surface-alt)' }}
                className="relative w-full h-full overflow-hidden"
              >
                <img
                  src={item.image}
                  alt=""
                  className="w-full h-full object-cover object-top"
                />
                <span
                  style={{
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-btn-text)',
                  }}
                  className="absolute bottom-1 right-1 w-5 h-5 flex items-center justify-center"
                >
                  {isBag ? (
                    <ShoppingBag className="w-2.5 h-2.5" strokeWidth={1.8} />
                  ) : (
                    <Heart className="w-2.5 h-2.5" fill="currentColor" strokeWidth={1.6} />
                  )}
                </span>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
