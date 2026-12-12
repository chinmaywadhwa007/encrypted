import type { CmsState } from '../types/admin';
import { createSeedCmsState } from '../data/seedCmsData';
import { ensureDesignPhilosophyInSections } from '../utils/philosophyUtils';

/**
 * Isolated API-ready CMS storage service.
 * Currently backed by browser localStorage (Mock Mode — changes are NOT persisted on a remote server).
 * Replace load/save/reset implementations with REST or GraphQL fetch calls when a backend API is connected.
 */
const CMS_STORAGE_KEY = 'encripted_admin_cms_v1';

export interface CmsService {
  mode: 'mock-local';
  loadState: () => CmsState;
  saveState: (state: CmsState) => void;
  resetState: () => CmsState;
}

export const cmsService: CmsService = {
  mode: 'mock-local',

  loadState(): CmsState {
    const seed = createSeedCmsState();
    try {
      const raw = localStorage.getItem(CMS_STORAGE_KEY);
      if (!raw) return seed;
      const parsed = JSON.parse(raw) as Partial<CmsState>;
      const mergedDraft = parsed.homepageDraft
        ? ensureDesignPhilosophyInSections(parsed.homepageDraft)
        : seed.homepageDraft;
      const mergedPublished = parsed.homepagePublished
        ? ensureDesignPhilosophyInSections(parsed.homepagePublished)
        : seed.homepagePublished;
      return {
        ...seed,
        ...parsed,
        homepageDraft: mergedDraft,
        homepagePublished: mergedPublished,
        settings: {
          ...seed.settings,
          ...(parsed.settings ?? {}),
          paymentGateways: {
            ...seed.settings.paymentGateways,
            ...(parsed.settings?.paymentGateways ?? {}),
          },
        },
      };
    } catch {
      return seed;
    }
  },

  saveState(state: CmsState): void {
    try {
      localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in mock mode
    }
  },

  resetState(): CmsState {
    const fresh = createSeedCmsState();
    try {
      localStorage.removeItem(CMS_STORAGE_KEY);
    } catch {
      // Ignore
    }
    return fresh;
  },
};
