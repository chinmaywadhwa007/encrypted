import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCms } from '../../context/CmsContext';
import { PRODUCTS } from '../../data/products';
import { formatINR } from '../../utils/format';

export const AccountWishlistSection: React.FC = () => {
  const { wishlistIds, toggleWishlist, addToCart } = useStore();
  const { publishedProducts } = useCms();
  const catalog = publishedProducts.length > 0 ? publishedProducts : PRODUCTS;

  const savedProducts = wishlistIds
    .map((id) => catalog.find((p) => p.id === id))
    .filter((p): p is (typeof catalog)[number] => Boolean(p));

  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <div
        style={{ borderBottomColor: 'var(--color-border)' }}
        className="pb-5 border-b flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <p
            style={{ color: 'var(--color-accent)' }}
            className="text-[10px] font-medium tracking-[0.26em] uppercase"
          >
            CURATED WARDROBE
          </p>
          <h1
            style={{ color: 'var(--color-heading)' }}
            className="font-editorial text-3xl sm:text-4xl mt-1.5"
          >
            My Wishlist
          </h1>
          <p style={{ color: 'var(--color-text-muted)' }} className="text-[13px] mt-1">
            {savedProducts.length === 0
              ? 'Save Winter 2026 pieces as you browse to revisit them anytime.'
              : `${savedProducts.length} saved ${savedProducts.length === 1 ? 'piece' : 'pieces'} ready for your bag.`}
          </p>
        </div>
        <Link
          to="/shop"
          className="sf-btn-outline px-4 py-2.5 text-[10.5px] font-medium tracking-[0.18em] uppercase inline-flex items-center gap-2"
        >
          <span>Continue Browsing</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {savedProducts.length === 0 ? (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            borderRadius: 'var(--radius-card)',
          }}
          className="border p-12 text-center space-y-3"
        >
          <Heart
            style={{ color: 'var(--color-accent)' }}
            className="w-8 h-8 mx-auto"
            strokeWidth={1.3}
          />
          <h2 style={{ color: 'var(--color-heading)' }} className="font-editorial text-2xl">
            Your Wishlist Is Empty
          </h2>
          <p
            style={{ color: 'var(--color-text-muted)' }}
            className="text-[12.5px] max-w-md mx-auto"
          >
            Tap the heart icon on any coat, knitwear piece, or winter accessory to curate your private wardrobe.
          </p>
          <Link
            to="/shop"
            className="sf-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[10.5px] font-medium tracking-[0.2em] uppercase mt-2"
          >
            <span>Explore Winter 2026</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {savedProducts.map((product) => {
            const activeSize =
              selectedSizes[product.id] ?? product.sizes[Math.min(2, product.sizes.length - 1)] ?? product.sizes[0];
            return (
              <article
                key={product.id}
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                  borderRadius: 'var(--radius-card)',
                }}
                className="border overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[3/4] overflow-hidden">
                  <Link to={`/product/${product.slug}`} className="block w-full h-full">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-[1.03]"
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      color: 'var(--color-heading)',
                      borderColor: 'var(--color-border)',
                    }}
                    className="absolute top-3 right-3 w-8 h-8 border inline-flex items-center justify-center hover:opacity-75 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.55} />
                  </button>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <Link
                      to={`/product/${product.slug}`}
                      style={{ color: 'var(--color-heading)' }}
                      className="text-[13.5px] font-medium hover:opacity-70 line-clamp-1"
                    >
                      {product.name}
                    </Link>
                    <p style={{ color: 'var(--color-text-muted)' }} className="text-[11.5px] mt-0.5 line-clamp-1">
                      {product.subtitle}
                    </p>
                    <p style={{ color: 'var(--color-heading)' }} className="text-[14px] font-semibold mt-2">
                      {formatINR(product.price)}
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <div className="flex flex-wrap gap-1.5">
                      {product.sizes.map((size) => {
                        const selected = activeSize === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() =>
                              setSelectedSizes((prev) => ({ ...prev, [product.id]: size }))
                            }
                            style={{
                              backgroundColor: selected
                                ? 'var(--color-btn-bg)'
                                : 'transparent',
                              color: selected
                                ? 'var(--color-btn-text)'
                                : 'var(--color-heading)',
                              borderColor: selected
                                ? 'var(--color-btn-bg)'
                                : 'var(--color-border)',
                            }}
                            className="min-w-[32px] h-7 px-2 border text-[10px] font-medium uppercase cursor-pointer"
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={(e) =>
                        addToCart(product, activeSize, product.colors[0], false, e.currentTarget)
                      }
                      className="sf-btn-primary w-full py-2.5 text-[10.5px] font-medium tracking-[0.2em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.6} />
                      <span>Add to Bag</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
