import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { SlidersHorizontal, X } from 'lucide-react';
import { JERSEY_PRODUCTS } from '../data/products';
import { JerseySize, KitType } from '../types/models';
import { ProductCard } from '../components/product/ProductCard';
import { formatZAR } from '../utils/format';

type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'popular';

interface FilterState {
  club: string;
  league: string;
  country: string;
  nationalOnly: boolean;
  season: string;
  size: JerseySize | '';
  maxPrice: number;
  kitType: KitType | '';
  era: '' | 'current' | 'retro';
  version: '' | 'Fan Version' | 'Player Version';
  newOnly: boolean;
}

const DEFAULT_FILTERS: FilterState = {
  club: '',
  league: '',
  country: '',
  nationalOnly: false,
  season: '',
  size: '',
  maxPrice: 2200,
  kitType: '',
  era: '',
  version: '',
  newOnly: false,
};

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<FilterState>(() => ({
    ...DEFAULT_FILTERS,
    newOnly: searchParams.get('filter') === 'new',
    era: searchParams.get('era') === 'retro' ? 'retro' : '',
    league: searchParams.get('league') || '',
    club: searchParams.get('club') || '',
    nationalOnly: searchParams.get('national') === 'true',
  }));
  const [sort, setSort] = useState<SortOption>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const isNew = searchParams.get('filter') === 'new';
    setFilters((prev) => ({ ...prev, newOnly: isNew }));
  }, [searchParams]);

  const uniqueClubs = useMemo(
    () => Array.from(new Set(JERSEY_PRODUCTS.map((p) => p.club))).sort(),
    []
  );
  const uniqueLeagues = useMemo(
    () => Array.from(new Set(JERSEY_PRODUCTS.map((p) => p.league))).sort(),
    []
  );
  const uniqueCountries = useMemo(
    () => Array.from(new Set(JERSEY_PRODUCTS.map((p) => p.country))).sort(),
    []
  );
  const uniqueSeasons = useMemo(
    () => Array.from(new Set(JERSEY_PRODUCTS.map((p) => p.season))).sort().reverse(),
    []
  );

  const filteredProducts = useMemo(() => {
    return JERSEY_PRODUCTS.filter((p) => {
      if (filters.club && p.club !== filters.club) return false;
      if (filters.league && p.league !== filters.league) return false;
      if (filters.country && p.country !== filters.country) return false;
      if (filters.nationalOnly && !p.isNationalTeam) return false;
      if (filters.season && p.season !== filters.season) return false;
      if (filters.size && !p.sizes.includes(filters.size)) return false;
      const comparePrice =
        filters.version === 'Player Version' ? p.price + p.playerVersionDelta : p.price;
      if (comparePrice > filters.maxPrice) return false;
      if (filters.kitType && p.kitType !== filters.kitType) return false;
      if (filters.era === 'retro' && !p.isRetro) return false;
      if (filters.era === 'current' && p.isRetro) return false;
      if (filters.newOnly && !p.isNewDrop) return false;
      return true;
    }).sort((a, b) => {
      switch (sort) {
        case 'newest':
          return Number(b.isNewDrop) - Number(a.isNewDrop) || a.featuredRank - b.featuredRank;
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'popular':
          return b.popularity - a.popularity;
        default:
          return a.featuredRank - b.featuredRank;
      }
    });
  }, [filters, sort]);

  const activeChips: { label: string; clear: () => void }[] = [];
  if (filters.newOnly) {
    activeChips.push({
      label: 'New Drops',
      clear: () => {
        setFilters((f) => ({ ...f, newOnly: false }));
        setSearchParams({});
      },
    });
  }
  if (filters.club)
    activeChips.push({
      label: `Club: ${filters.club}`,
      clear: () => setFilters((f) => ({ ...f, club: '' })),
    });
  if (filters.league)
    activeChips.push({
      label: `League: ${filters.league}`,
      clear: () => setFilters((f) => ({ ...f, league: '' })),
    });
  if (filters.country)
    activeChips.push({
      label: `Country: ${filters.country}`,
      clear: () => setFilters((f) => ({ ...f, country: '' })),
    });
  if (filters.nationalOnly)
    activeChips.push({
      label: 'National Teams',
      clear: () => setFilters((f) => ({ ...f, nationalOnly: false })),
    });
  if (filters.season)
    activeChips.push({
      label: `Season: ${filters.season}`,
      clear: () => setFilters((f) => ({ ...f, season: '' })),
    });
  if (filters.size)
    activeChips.push({
      label: `Size: ${filters.size}`,
      clear: () => setFilters((f) => ({ ...f, size: '' })),
    });
  if (filters.kitType)
    activeChips.push({
      label: `Kit: ${filters.kitType}`,
      clear: () => setFilters((f) => ({ ...f, kitType: '' })),
    });
  if (filters.era)
    activeChips.push({
      label: filters.era === 'retro' ? 'Retro' : 'Current Season',
      clear: () => setFilters((f) => ({ ...f, era: '' })),
    });
  if (filters.version)
    activeChips.push({
      label: filters.version,
      clear: () => setFilters((f) => ({ ...f, version: '' })),
    });
  if (filters.maxPrice < 2200)
    activeChips.push({
      label: `Up to ${formatZAR(filters.maxPrice)}`,
      clear: () => setFilters((f) => ({ ...f, maxPrice: 2200 })),
    });

  const clearAll = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchParams({});
  };

  const renderFilterControls = () => (
    <div className="space-y-6">
      {/* Era: Current / Retro */}
      <div>
        <label className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
          Collection
        </label>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          {(
            [
              { val: '', label: 'All' },
              { val: 'current', label: 'Current' },
              { val: 'retro', label: 'Retro' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setFilters((f) => ({ ...f, era: opt.val }))}
              className={`rounded-lg py-2 font-mono text-[11px] uppercase transition-colors ${
                filters.era === opt.val
                  ? 'bg-[#C8FF00] font-semibold text-[#08090B]'
                  : 'border border-white/10 text-zinc-300 hover:border-white/25'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* National Teams Toggle */}
      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-3">
        <span className="font-mono text-xs uppercase tracking-wider text-zinc-200">
          National Teams Only
        </span>
        <input
          type="checkbox"
          checked={filters.nationalOnly}
          onChange={(e) => setFilters((f) => ({ ...f, nationalOnly: e.target.checked }))}
          className="h-4 w-4 accent-[#C8FF00]"
        />
      </label>

      {/* Kit Type */}
      <div>
        <label className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
          Home / Away / Third
        </label>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {(['Home', 'Away', 'Third', 'Retro', 'Training'] as KitType[]).map((kt) => (
            <button
              key={kt}
              type="button"
              onClick={() =>
                setFilters((f) => ({ ...f, kitType: f.kitType === kt ? '' : kt }))
              }
              className={`rounded-lg px-3 py-1.5 font-mono text-[11px] uppercase transition-colors ${
                filters.kitType === kt
                  ? 'bg-[#F4F5F2] font-semibold text-[#08090B]'
                  : 'border border-white/10 text-zinc-400 hover:text-white'
              }`}
            >
              {kt}
            </button>
          ))}
        </div>
      </div>

      {/* Player / Fan Version */}
      <div>
        <label className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
          Version Cut
        </label>
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          {(['Fan Version', 'Player Version'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setFilters((f) => ({ ...f, version: f.version === v ? '' : v }))}
              className={`rounded-lg py-2 font-mono text-[11px] uppercase transition-colors ${
                filters.version === v
                  ? 'bg-[#C8FF00] font-semibold text-[#08090B]'
                  : 'border border-white/10 text-zinc-300 hover:border-white/25'
              }`}
            >
              {v.replace(' Version', '')}
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div>
        <label className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
          Size
        </label>
        <div className="mt-2.5 grid grid-cols-5 gap-1.5">
          {(['S', 'M', 'L', 'XL', 'XXL'] as JerseySize[]).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setFilters((f) => ({ ...f, size: f.size === sz ? '' : sz }))}
              className={`rounded-lg py-2 font-mono text-xs transition-colors ${
                filters.size === sz
                  ? 'bg-[#C8FF00] font-semibold text-[#08090B]'
                  : 'border border-white/10 text-zinc-300 hover:border-white/25'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Dropdown Filters: Club, League, Country, Season */}
      <div className="space-y-3.5">
        <div>
          <label
            htmlFor="filter-club"
            className="block font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400"
          >
            Club / Team
          </label>
          <select
            id="filter-club"
            value={filters.club}
            onChange={(e) => setFilters((f) => ({ ...f, club: e.target.value }))}
            className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#0E1014] px-3 py-2.5 text-sm text-[#F4F5F2] focus:border-[#C8FF00] focus:outline-none"
          >
            <option value="">All Clubs & Teams</option>
            {uniqueClubs.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-league"
            className="block font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400"
          >
            League
          </label>
          <select
            id="filter-league"
            value={filters.league}
            onChange={(e) => setFilters((f) => ({ ...f, league: e.target.value }))}
            className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#0E1014] px-3 py-2.5 text-sm text-[#F4F5F2] focus:border-[#C8FF00] focus:outline-none"
          >
            <option value="">All Leagues</option>
            {uniqueLeagues.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-country"
            className="block font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400"
          >
            Country
          </label>
          <select
            id="filter-country"
            value={filters.country}
            onChange={(e) => setFilters((f) => ({ ...f, country: e.target.value }))}
            className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#0E1014] px-3 py-2.5 text-sm text-[#F4F5F2] focus:border-[#C8FF00] focus:outline-none"
          >
            <option value="">All Countries</option>
            {uniqueCountries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-season"
            className="block font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400"
          >
            Season
          </label>
          <select
            id="filter-season"
            value={filters.season}
            onChange={(e) => setFilters((f) => ({ ...f, season: e.target.value }))}
            className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#0E1014] px-3 py-2.5 text-sm text-[#F4F5F2] focus:border-[#C8FF00] focus:outline-none"
          >
            <option value="">All Seasons</option>
            {uniqueSeasons.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Price Slider */}
      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="filter-price"
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400"
          >
            Max Price
          </label>
          <span className="font-mono text-xs font-semibold text-[#C8FF00]">
            {formatZAR(filters.maxPrice)}
          </span>
        </div>
        <input
          id="filter-price"
          type="range"
          min={1000}
          max={2200}
          step={50}
          value={filters.maxPrice}
          onChange={(e) => setFilters((f) => ({ ...f, maxPrice: Number(e.target.value) }))}
          className="mt-2.5 w-full accent-[#C8FF00]"
        />
        <div className="mt-1 flex justify-between font-mono text-[10px] text-zinc-500">
          <span>R1 000</span>
          <span>R2 200+</span>
        </div>
      </div>

      {activeChips.length > 0 && (
        <button
          type="button"
          onClick={clearAll}
          className="w-full rounded-lg border border-white/15 py-2.5 font-mono text-xs uppercase tracking-wider text-zinc-300 transition-colors hover:border-[#C8FF00] hover:text-[#C8FF00]"
        >
          Clear Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#08090B] pt-24 pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <header className="border-b border-white/[0.08] pb-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#C8FF00]">
            {filters.newOnly ? 'Season 2026/27 · New Drops' : 'Complete Kit Catalogue'}
          </p>
          <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h1 className="font-display text-5xl font-black uppercase leading-none text-[#F4F5F2] sm:text-8xl">
              FIND YOUR COLOURS.
            </h1>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-400">
              Showing <strong className="text-[#F4F5F2]">{filteredProducts.length}</strong>{' '}
              {filteredProducts.length === 1 ? 'jersey' : 'jerseys'}
            </p>
          </div>
        </header>

        {/* Controls Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-[#F4F5F2] lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#C8FF00]" />
              Filters {activeChips.length > 0 && `(${activeChips.length})`}
            </button>

            {activeChips.map((chip) => (
              <motion.button
                key={chip.label}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C8FF00]/40 bg-[#C8FF00]/10 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#C8FF00]"
              >
                {chip.label}
                <X className="h-3 w-3" />
              </motion.button>
            ))}

            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-zinc-400 underline underline-offset-4 hover:text-white"
              >
                Clear Filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <label
              htmlFor="shop-sort"
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400"
            >
              Sort:
            </label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="rounded-lg border border-white/12 bg-[#0E1014] px-3.5 py-2 text-xs font-medium text-[#F4F5F2] focus:border-[#C8FF00] focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price Low to High</option>
              <option value="price-desc">Price High to Low</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>

        {/* Main Grid + Desktop Filter Rail */}
        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 rounded-2xl border border-white/[0.08] bg-[#0C0E13] p-5">
              {renderFilterControls()}
            </div>
          </aside>

          <div className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-14 text-center">
                <p className="font-display text-3xl font-bold uppercase text-[#F4F5F2]">
                  No jerseys match those filters
                </p>
                <p className="mt-2 text-sm text-zinc-400">
                  Reset a filter or widen your price range to explore the full squad.
                </p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-6 rounded-lg bg-[#C8FF00] px-6 py-3 font-display text-base font-extrabold uppercase tracking-wider text-[#08090B]"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <motion.div layout className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    variant={product.isRetro ? 'vault' : 'standard'}
                  />
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileFiltersOpen(false)}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-[88%] max-w-sm flex-col bg-[#0B0D12]"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <h2 className="font-display text-2xl font-black uppercase text-[#F4F5F2]">
                  Filters
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">{renderFilterControls()}</div>
              <div className="border-t border-white/10 p-4">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-full rounded-lg bg-[#C8FF00] py-3 font-display text-lg font-black uppercase tracking-wider text-[#08090B]"
                >
                  Show {filteredProducts.length} Jerseys
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
