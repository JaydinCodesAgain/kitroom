import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Clock, Search, Shield, TrendingUp, User, Globe, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { JERSEY_PRODUCTS } from '../../data/products';
import { CLUBS } from '../../data/clubs';
import { NATIONAL_TEAMS } from '../../data/nationalTeams';
import { performSmartSearch } from '../../utils/fuzzySearch';
import { formatZAR } from '../../utils/format';
import { JerseyArtwork } from '../product/JerseyArtwork';
import { ClubCrest } from '../ui/ClubCrest';

const TRENDING_SEARCHES = [
  'Real Madrid',
  'South Africa',
  'Ronaldo',
  'retro Milan',
  'Barcelona away',
  'United',
  'Portugal',
];

export function SearchOverlay() {
  const { isSearchOpen, setSearchOpen, recentSearches, addRecentSearch, clearRecentSearches } =
    useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSearchOpen) setSearchOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, setSearchOpen]);

  const results = useMemo(
    () => performSmartSearch(query, JERSEY_PRODUCTS, CLUBS, NATIONAL_TEAMS),
    [query]
  );

  const hasResults =
    results.products.length > 0 ||
    results.clubs.length > 0 ||
    results.countries.length > 0 ||
    results.players.length > 0;

  const submitSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    addRecentSearch(clean);
    setSearchOpen(false);
    navigate(`/search?q=${encodeURIComponent(clean)}`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitSearch(query);
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 overflow-y-auto bg-[#050C17]/92 backdrop-blur-2xl"
          role="dialog"
          aria-modal="true"
          aria-label="Search KIT LOCKER"
          onClick={() => setSearchOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="mx-auto min-h-screen max-w-5xl px-4 pb-16 pt-6 sm:px-6 sm:pt-12"
          >
            {/* Top Search Input */}
            <form onSubmit={handleSubmit} className="relative flex items-center gap-3 border-b border-white/15 pb-5">
              <Search className="h-6 w-6 shrink-0 text-[#E65A5A]" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search club, player, country or jersey..."
                className="w-full bg-transparent font-display text-3xl font-bold uppercase tracking-wide text-[#F0ECE1] placeholder:text-zinc-600 focus:outline-none sm:text-5xl"
                aria-label="Search club, player, country or jersey"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="rounded-lg px-2.5 py-1 font-mono text-xs uppercase text-zinc-400 hover:text-white"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-zinc-300 transition-colors hover:border-white/40 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </form>

            {/* Empty State: Recent + Trending */}
            {!query.trim() && (
              <div className="mt-10 grid gap-10 md:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
                      <Clock className="h-3.5 w-3.5" />
                      Recent Searches
                    </h3>
                    {recentSearches.length > 0 && (
                      <button
                        type="button"
                        onClick={clearRecentSearches}
                        className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 hover:text-white"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {recentSearches.length === 0 ? (
                      <p className="text-sm text-zinc-500">No recent searches yet.</p>
                    ) : (
                      recentSearches.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setQuery(term)}
                          className="border border-white/12 bg-white/[0.03] px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-zinc-200 transition-colors hover:border-[#E65A5A] hover:text-[#E65A5A]"
                        >
                          {term}
                        </button>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#E65A5A]">
                    <TrendingUp className="h-3.5 w-3.5" />
                    Trending in the Tunnel
                  </h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {TRENDING_SEARCHES.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="border border-white/12 bg-white/[0.03] px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-zinc-200 transition-colors hover:border-[#E65A5A] hover:text-[#E65A5A]"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Live Grouped Suggestions */}
            {query.trim() && (
              <div className="mt-8 space-y-10">
                {!hasResults ? (
                  <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-10 text-center">
                    <p className="font-display text-3xl font-bold uppercase text-[#F0ECE1]">
                      No direct match for “{query}”
                    </p>
                    <p className="mt-2 text-sm text-zinc-400">
                      Try searching a club like “Real Madrid”, a player like “Ronaldo”, “retro
                      Milan”, or “South Africa”.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-10 lg:grid-cols-12">
                    {/* Products Column */}
                    <div className="lg:col-span-7">
                      <div className="flex items-center justify-between">
                        <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
                          Products ({results.products.length})
                        </h3>
                        <button
                          type="button"
                          onClick={() => submitSearch(query)}
                          className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-[#E65A5A] hover:underline"
                        >
                          View all results <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-4 space-y-2.5">
                        {results.products.slice(0, 5).map((p) => (
                          <Link
                            key={p.id}
                            to={`/product/${p.id}`}
                            onClick={() => {
                              addRecentSearch(query);
                              setSearchOpen(false);
                            }}
                            className="group flex items-center gap-4 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 transition-colors hover:border-white/25 hover:bg-white/[0.06]"
                          >
                            <div className="flex h-16 w-14 shrink-0 items-center justify-center rounded-lg bg-[#0D192B] p-1.5">
                              <JerseyArtwork design={p.design} imageUrl={p.imageUrl} className="h-full w-auto" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                                {p.club} · {p.season} · {p.kitType}
                              </p>
                              <p className="truncate font-display text-xl font-bold uppercase tracking-wide text-[#F0ECE1] group-hover:text-[#E65A5A]">
                                {p.name}
                              </p>
                            </div>
                            <span className="font-mono text-sm font-semibold text-[#F0ECE1]">
                              {formatZAR(p.price)}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Clubs, Countries & Players Column */}
                    <div className="space-y-7 lg:col-span-5">
                      {results.clubs.length > 0 && (
                        <div>
                          <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
                            <Shield className="h-3.5 w-3.5" />
                            Clubs
                          </h3>
                          <div className="mt-3 space-y-2">
                            {results.clubs.map((c) => (
                              <Link
                                key={c.slug}
                                to={`/clubs/${c.slug}`}
                                onClick={() => {
                                  addRecentSearch(c.name);
                                  setSearchOpen(false);
                                }}
                                className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5 transition-colors hover:border-white/25 hover:bg-white/[0.05]"
                              >
                                <ClubCrest
                                  monogram={c.crestMonogram}
                                  primaryColor={c.primaryColor}
                                  secondaryColor={c.secondaryColor}
                                  accentColor={c.accentColor}
                                  shape={c.crestShape}
                                  crestUrl={c.crestUrl}
                                  size={36}
                                />
                                <div>
                                  <p className="font-display text-lg font-bold uppercase text-[#F0ECE1]">
                                    {c.name}
                                  </p>
                                  <p className="text-xs text-zinc-500">
                                    {c.league} · {c.country}
                                  </p>
                                </div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}

                      {results.countries.length > 0 && (
                        <div>
                          <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
                            <Globe className="h-3.5 w-3.5" />
                            Countries
                          </h3>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {results.countries.map((nt) => (
                              <Link
                                key={nt.slug}
                                to={`/national-teams?team=${nt.slug}`}
                                onClick={() => {
                                  addRecentSearch(nt.name);
                                  setSearchOpen(false);
                                }}
                                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-sm text-[#F0ECE1] transition-colors hover:border-[#E65A5A]"
                              >
                                <span
                                  className="h-2.5 w-2.5 rounded-full"
                                  style={{ backgroundColor: nt.primaryColor }}
                                />
                                {nt.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}

                      {results.players.length > 0 && (
                        <div>
                          <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
                            <User className="h-3.5 w-3.5" />
                            Players
                          </h3>
                          <div className="mt-3 space-y-2">
                            {results.players.map((pl) => (
                              <Link
                                key={`${pl.name}-${pl.productId}`}
                                to={`/product/${pl.productId}`}
                                onClick={() => {
                                  addRecentSearch(pl.name);
                                  setSearchOpen(false);
                                }}
                                className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-sm transition-colors hover:border-[#E65A5A]/50"
                              >
                                <span className="font-medium text-[#F0ECE1]">{pl.name}</span>
                                <span className="font-mono text-[11px] uppercase text-zinc-400">
                                  {pl.team}
                                </span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
