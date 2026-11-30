import { MouseEvent, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { Heart, Plus, ShoppingBag } from 'lucide-react';
import { JerseySize, Product } from '../../types/models';
import { formatZAR } from '../../utils/format';
import { useStore } from '../../context/StoreContext';
import { JerseyArtwork } from './JerseyArtwork';

interface ProductCardProps {
  product: Product;
  variant?: 'standard' | 'editorial' | 'vault';
}

export function ProductCard({ product, variant = 'standard' }: ProductCardProps) {
  const { addToCart, isWishlisted, toggleWishlist } = useStore();
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [showSizes, setShowSizes] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  // Zero-re-render GPU hover tilt using MotionValues
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rotateX = useSpring(rawRx, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rawRy, { stiffness: 260, damping: 24 });

  const wishlisted = isWishlisted(product.id);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    rawRx.set(-y * 6);
    rawRy.set(x * 7);
  };

  const handleMouseLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
    setHovered(false);
    setShowSizes(false);
  };

  const handleQuickAdd = (size: JerseySize, e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({ product, size, version: 'Fan Version', openDrawer: true });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 600);
  };

  const isEditorial = variant === 'editorial';
  const isVault = variant === 'vault';

  return (
    <motion.article
      ref={cardRef}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      className={`group relative flex flex-col overflow-hidden border transition-colors duration-300 ${
        isVault
          ? 'border-[#D6A566]/20 bg-[#12100E] hover:border-[#D6A566]/50'
          : 'border-white/[0.07] bg-[#0F1116] hover:border-white/20'
      } ${isEditorial ? 'rounded-2xl' : 'rounded-xl'}`}
    >
      {/* Dynamic Club-Colour Atmospheric Glow on Hover */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(circle at 50% 35%, ${product.clubColor}2e 0%, ${product.secondaryClubColor}12 42%, transparent 74%)`,
        }}
      />

      {/* Top Overlay Badges + Wishlist Heart */}
      <div className="relative z-10 flex items-center justify-between px-2.5 pt-2.5 sm:px-4 sm:pt-4">
        <div className="flex items-center gap-1.5">
          {product.isNewDrop && !product.isRetro && (
            <span className="bg-[#C8FF00] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#08090B] sm:px-2 sm:text-[10px]">
              NEW
            </span>
          )}
          {product.isRetro && (
            <span className="border border-[#D6A566]/40 bg-[#D6A566]/10 px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-[#E6C08A] sm:px-2 sm:text-[10px]">
              {product.season}
            </span>
          )}
          {!product.isNewDrop && !product.isRetro && (
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-zinc-500 sm:text-[10px]">
              {product.kitType}
            </span>
          )}
        </div>

        <motion.button
          type="button"
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          whileTap={{ scale: 0.8 }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#08090B]/70 text-zinc-300 transition-colors hover:border-white/30 hover:text-white sm:h-9 sm:w-9"
        >
          <Heart
            className={`h-3.5 w-3.5 transition-all duration-200 sm:h-4 sm:w-4 ${
              wishlisted ? 'scale-110 fill-[#C8FF00] text-[#C8FF00]' : ''
            }`}
          />
        </motion.button>
      </div>

      {/* Jersey Visual Stage */}
      <Link
        to={`/product/${product.id}`}
        className={`relative z-10 flex flex-1 items-center justify-center px-3 sm:px-6 ${
          isEditorial ? 'py-5 sm:py-10' : 'py-3.5 sm:py-5'
        }`}
      >
        <div
          className={`w-full transition-transform duration-300 ease-out will-change-transform ${
            isEditorial ? 'max-w-[190px] sm:max-w-[270px]' : 'max-w-[145px] sm:max-w-[215px]'
          } ${justAdded ? 'scale-95' : hovered ? '-translate-y-2 scale-[1.05] -rotate-1' : ''}`}
        >
          <JerseyArtwork
            design={product.design}
            imageUrl={product.imageUrl}
            alt={`${product.name} (${product.season})`}
            className="h-auto max-h-[175px] w-full sm:max-h-[255px]"
          />
        </div>

        {/* Desktop Quick-Add Drawer Reveal on Hover */}
        <div
          className={`absolute inset-x-3 bottom-3 z-20 hidden transition-all duration-200 lg:block ${
            hovered || showSizes
              ? 'translate-y-0 opacity-100'
              : 'pointer-events-none translate-y-2 opacity-0'
          }`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          {showSizes ? (
            <div className="rounded-lg border border-white/15 bg-[#0A0C10]/95 p-2">
              <div className="mb-1.5 flex items-center justify-between px-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                  Select Size
                </span>
                <button
                  type="button"
                  onClick={() => setShowSizes(false)}
                  className="text-[10px] text-zinc-500 hover:text-white"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={(e) => handleQuickAdd(size, e)}
                    className="rounded bg-white/[0.06] py-1.5 font-mono text-xs font-medium text-white transition-colors hover:bg-[#C8FF00] hover:text-[#08090B]"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowSizes(true);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#F4F5F2] py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#08090B] shadow-lg transition-colors hover:bg-[#C8FF00]"
            >
              <Plus className="h-3.5 w-3.5" />
              Quick Add
            </button>
          )}
        </div>
      </Link>

      {/* Product Info Footer */}
      <div className="relative z-10 border-t border-white/[0.06] bg-[#0B0D11]/90 px-3 py-3 sm:px-4 sm:py-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
          <div className="min-w-0">
            <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400 sm:text-[11px]">
              {product.club}
            </p>
            <Link
              to={`/product/${product.id}`}
              className="mt-0.5 block truncate font-display text-base font-bold uppercase tracking-wide text-[#F4F5F2] transition-colors group-hover:text-[#C8FF00] sm:text-xl"
            >
              {product.name}
            </Link>
          </div>
          <span className="shrink-0 font-mono text-xs font-semibold text-[#F4F5F2] sm:text-sm">
            {formatZAR(product.price)}
          </span>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 sm:mt-3">
          <div className="flex items-center gap-1.5" aria-label="Available colours">
            {product.availableColors.slice(0, 3).map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="h-2.5 w-2.5 rounded-full border border-white/25 sm:h-3 sm:w-3"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={(e) => handleQuickAdd('L', e)}
            aria-label={`Quick add ${product.name} size L to bag`}
            className="inline-flex items-center gap-1 rounded-md border border-white/12 bg-white/[0.05] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-200 transition-colors active:bg-[#C8FF00] active:text-[#08090B] lg:hidden"
          >
            <ShoppingBag className="h-3 w-3" />
            Add
          </button>
        </div>
      </div>
    </motion.article>
  );
}
