import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { LOOKBOOK_ENTRIES } from '../data/collections';
import { getProductById } from '../data/products';
import { useCms } from '../context/CmsContext';
import { formatINR } from '../utils/format';

export const LookbookPage: React.FC = () => {
  const { state, publishedProducts } = useCms();
  const cmsEditorialStories = state.editorialPages.filter(
    (p) => p.status === 'Published' && (p.category === 'Lookbook' || p.category === 'Story'),
  );
  return (
    <main
      style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-text)' }}
      className="pb-24"
    >
      <section
        style={{
          backgroundColor: 'var(--color-footer-bg)',
          color: 'var(--color-footer-text)',
          borderBottom: 'var(--border-width) solid var(--color-border)',
        }}
        className="py-20 lg:py-28"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <p style={{ color: 'var(--color-accent)' }} className="text-[10px] tracking-[0.3em] uppercase">
            ENCRIPTED — EDITORIAL ARCHIVE
          </p>
          <h1 className="font-editorial text-5xl sm:text-6xl lg:text-7xl font-light mt-4 leading-[0.98]">
            WINTER 2026 — <span className="italic">THE WINTER EDIT</span>
          </h1>
          <p
            style={{ color: 'var(--color-footer-muted)' }}
            className="mt-6 text-[14px] max-w-xl leading-relaxed font-light"
          >
            A visual study in proportion, warmth, and architectural restraint.
            Every silhouette photographed in natural winter daylight—styled for
            effortless movement.
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-16 lg:pt-24 space-y-24 lg:space-y-32">
        {LOOKBOOK_ENTRIES.map((entry, idx) => {
          const isReversed = idx % 2 === 1;
          const shoppable = entry.productIds
            .map((id) => publishedProducts.find((p) => p.id === id) ?? getProductById(id))
            .filter((p): p is NonNullable<typeof p> => Boolean(p));

          return (
            <motion.article
              key={entry.id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
            >
              <div
                className={`lg:col-span-7 overflow-hidden bg-[#EAE7E0] ${
                  isReversed ? 'lg:order-2' : ''
                }`}
              >
                <div className={idx === 0 ? 'aspect-[16/10]' : 'aspect-[4/5]'}>
                  <img
                    src={entry.image}
                    alt={entry.title}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              <div
                className={`lg:col-span-5 ${isReversed ? 'lg:order-1' : ''}`}
              >
                <p style={{ color: 'var(--color-accent)' }} className="text-[10px] tracking-[0.28em] uppercase">
                  {entry.number} — WINTER 2026
                </p>
                <h2
                  style={{ color: 'var(--color-heading)' }}
                  className="font-editorial text-4xl sm:text-5xl font-light mt-3 leading-tight"
                >
                  {entry.title}
                </h2>
                <p
                  style={{ color: 'var(--color-text-muted)' }}
                  className="mt-4 text-[14px] leading-relaxed font-light"
                >
                  {entry.caption}
                </p>

                <div
                  style={{ borderTopColor: 'var(--color-border)' }}
                  className="mt-8 pt-6 border-t space-y-3"
                >
                  <p
                    style={{ color: 'var(--color-heading)' }}
                    className="text-[10px] font-semibold tracking-[0.24em] uppercase mb-4"
                  >
                    SHOP THIS LOOK
                  </p>
                  {shoppable.map((product) => (
                    <Link
                      key={product.id}
                      to={`/product/${product.slug}`}
                      className="sf-surface group flex items-center justify-between gap-4 p-3 transition-opacity hover:opacity-90"
                    >
                      <div className="flex items-center gap-3.5">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-12 h-16 object-cover object-top"
                        />
                        <div>
                          <p style={{ color: 'var(--color-heading)' }} className="text-[13px] font-medium">
                            {product.name}
                          </p>
                          <p style={{ color: 'var(--color-text-muted)' }} className="text-[12px] mt-0.5">
                            {formatINR(product.price)}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        style={{ color: 'var(--color-heading)' }}
                        className="w-4 h-4 transition-transform group-hover:translate-x-1"
                        strokeWidth={1.5}
                      />
                    </Link>
                  ))}
                </div>
              </div>
            </motion.article>
          );
        })}

        {/* CMS-Managed Published Editorial Chapters */}
        {cmsEditorialStories.length > 0 && (
          <div
            style={{ borderTopColor: 'var(--color-border)' }}
            className="pt-12 border-t space-y-12"
          >
            <div>
              <p style={{ color: 'var(--color-accent)' }} className="text-[10px] tracking-[0.28em] uppercase">
                STUDIO JOURNAL — CMS DISPATCH
              </p>
              <h2
                style={{ color: 'var(--color-heading)' }}
                className="font-editorial text-3xl sm:text-4xl font-light mt-2"
              >
                Atelier Notes &amp; Chapters
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {cmsEditorialStories.map((story) => (
                <article
                  key={story.id}
                  className="sf-surface overflow-hidden flex flex-col"
                >
                  {story.image && (
                    <div
                      style={{ backgroundColor: 'var(--color-surface-alt)' }}
                      className="aspect-[16/10] overflow-hidden"
                    >
                      <img
                        src={story.image}
                        alt={story.title}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  )}
                  <div className="p-7 flex-1 flex flex-col">
                    <p style={{ color: 'var(--color-accent)' }} className="text-[9px] tracking-[0.24em] uppercase">
                      {story.category} · {story.updatedAt}
                    </p>
                    <h3
                      style={{ color: 'var(--color-heading)' }}
                      className="font-editorial text-2xl sm:text-3xl font-light mt-2"
                    >
                      {story.title}
                    </h3>
                    <p style={{ color: 'var(--color-text)' }} className="text-[13px] mt-3 leading-relaxed">
                      {story.excerpt}
                    </p>
                    <p
                      style={{ color: 'var(--color-text-muted)' }}
                      className="text-[12px] mt-3 leading-relaxed"
                    >
                      {story.body}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
};
