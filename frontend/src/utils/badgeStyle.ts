import type React from 'react';

export type BadgeKind = 'new' | 'bestseller' | 'sale' | 'soldout' | 'editorial';

export function classifyProductBadge(label: string): BadgeKind {
  const normalized = label.trim().toLowerCase();
  if (normalized.includes('sold out') || normalized.includes('out of stock')) {
    return 'soldout';
  }
  if (normalized.includes('sale') || normalized.includes('%') || normalized.includes('off')) {
    return 'sale';
  }
  if (normalized.includes('bestseller') || normalized.includes('best seller')) {
    return 'bestseller';
  }
  if (normalized.includes('new')) {
    return 'new';
  }
  return 'editorial';
}

export function getProductBadgeStyle(label: string): React.CSSProperties {
  const kind = classifyProductBadge(label);
  switch (kind) {
    case 'new':
      return {
        backgroundColor: 'var(--color-badge-new-bg)',
        color: 'var(--color-badge-new-text)',
        borderColor: 'var(--color-badge-new-bg)',
        borderRadius: 'var(--radius-button)',
      };
    case 'bestseller':
      return {
        backgroundColor: 'var(--color-badge-bestseller-bg)',
        color: 'var(--color-badge-bestseller-text)',
        borderColor: 'var(--color-badge-bestseller-bg)',
        borderRadius: 'var(--radius-button)',
      };
    case 'sale':
      return {
        backgroundColor: 'var(--color-badge-sale-bg)',
        color: 'var(--color-badge-sale-text)',
        borderColor: 'var(--color-badge-sale-bg)',
        borderRadius: 'var(--radius-button)',
      };
    case 'soldout':
      return {
        backgroundColor: 'var(--color-badge-soldout-bg)',
        color: 'var(--color-badge-soldout-text)',
        borderColor: 'var(--color-badge-soldout-bg)',
        borderRadius: 'var(--radius-button)',
      };
    default:
      return {
        backgroundColor: 'var(--color-surface)',
        color: 'var(--color-heading)',
        borderColor: 'var(--color-border)',
        borderRadius: 'var(--radius-button)',
      };
  }
}
