import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getProductById } from '../data/products';
import { JerseySize } from '../types/models';
import { formatZAR } from '../utils/format';
import { JerseyArtwork } from '../components/product/JerseyArtwork';

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const [selectedSizes, setSelectedSizes] = useState<Record<string, JerseySize>>({});

  return (
    <div className="min-h-screen bg-[#08111E] pt-24 pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <header className="border-b border-white/[0.08] pb-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E65A5A]">
            Saved Collection
          </p>
          <h1 className="mt-2 font-display text-6xl font-black uppercase leading-none text-[#F0ECE1]">
            YOUR WISHLIST
          </h1>
        </header>

        {wishlist.length === 0 ? (
          <div className="mt-14 rounded-3xl border border-white/[0.08] bg-[#0E1B2E] p-14 text-center">
            <Heart className="mx-auto h-12 w-12 text-zinc-600" />
            <h2 className="mt-4 font-display text-4xl font-bold uppercase text-[#F0ECE1]">
              No Saved Shirts Yet
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Tap the heart on any jersey to build your personal kit locker.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex h-12 items-center rounded-xl bg-[#E65A5A] px-7 font-display text-xl font-black uppercase tracking-wider text-[#08111E]"
            >
              Explore Kits
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {wishlist.map((entry) => {
              const product = getProductById(entry.productId);
              if (!product) return null;
              const chosenSize = selectedSizes[product.id] ?? 'L';
              return (
                <article
                  key={product.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0E1B2E] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                        {product.club} · {product.season}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="text-zinc-500 transition-colors hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <Link
                      to={`/product/${product.id}`}
                      className="my-5 flex items-center justify-center rounded-xl bg-[#15263F] p-6"
                    >
                      <JerseyArtwork design={product.design} imageUrl={product.imageUrl} className="h-48 w-auto" />
                    </Link>

                    <div className="flex items-start justify-between gap-3">
                      <Link
                        to={`/product/${product.id}`}
                        className="font-display text-2xl font-black uppercase text-[#F0ECE1] hover:text-[#E65A5A]"
                      >
                        {product.name}
                      </Link>
                      <span className="font-mono text-base font-bold text-[#F0ECE1]">
                        {formatZAR(product.price)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-white/[0.07] pt-4">
                    <div className="grid grid-cols-5 gap-1.5">
                      {product.sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() =>
                            setSelectedSizes((prev) => ({ ...prev, [product.id]: sz }))
                          }
                          className={`rounded-lg py-1.5 font-mono text-xs transition-colors ${
                            chosenSize === sz
                              ? 'bg-[#F0ECE1] font-semibold text-[#08111E]'
                              : 'border border-white/10 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        addToCart({
                          product,
                          size: chosenSize,
                          version: 'Fan Version',
                          openDrawer: true,
                        });
                      }}
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#E65A5A] font-display text-lg font-black uppercase tracking-wider text-[#08111E]"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      Move to Bag ({chosenSize})
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
