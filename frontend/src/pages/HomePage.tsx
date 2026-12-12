import React from 'react';
import { useCms } from '../context/CmsContext';
import { HeroSection } from '../components/home/HeroSection';
import { CategoryShowcase } from '../components/home/CategoryShowcase';
import { WinterCampaignBanner } from '../components/home/WinterCampaignBanner';
import { DesignPhilosophySection } from '../components/home/DesignPhilosophySection';
import { ShopByCollection } from '../components/home/ShopByCollection';
import { BestOfSection } from '../components/home/BestOfSection';
import { EditorialManifesto } from '../components/home/EditorialManifesto';

export const HomePage: React.FC = () => {
  const { state } = useCms();

  const orderedSections = [...state.homepagePublished]
    .filter((sec) => sec.enabled)
    .sort((a, b) => a.order - b.order);

  return (
    <main>
      {orderedSections.map((sec) => {
        switch (sec.type) {
          case 'hero_campaign':
            return <HeroSection key={sec.id} section={sec} />;
          case 'category_showcase':
            return <CategoryShowcase key={sec.id} section={sec} />;
          case 'winter_campaign_banner':
            return <WinterCampaignBanner key={sec.id} section={sec} />;
          case 'design_philosophy':
            return <DesignPhilosophySection key={sec.id} section={sec} />;
          case 'shop_by_collection':
            return <ShopByCollection key={sec.id} section={sec} />;
          case 'best_of_encripted':
            return <BestOfSection key={sec.id} section={sec} />;
          case 'editorial_story':
            return <EditorialManifesto key={sec.id} section={sec} mode="story" />;
          case 'trust_service':
            return <EditorialManifesto key={sec.id} section={sec} mode="trust" />;
          default:
            // announcement_bar, newsletter, footer are rendered by the storefront shell
            return null;
        }
      })}
    </main>
  );
};
