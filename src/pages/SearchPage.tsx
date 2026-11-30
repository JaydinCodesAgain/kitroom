import { FormEvent, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { JERSEY_PRODUCTS } from '../data/products';
import { CLUBS } from '../data/clubs';
import { NATIONAL_TEAMS } from '../data/nationalTeams';
import { performSmartSearch } from '../utils/fuzzySearch';
import { ProductCard } from '../components/product/ProductCard';
import { ClubCrest } from '../components/ui/ClubCrest';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const qParam = searchParams.get('q') || '';
  const [input, setInput] = useState(qParam);

  const results = useMemo(
    () => performSmartSearch(qParam, JERSEY_PRODUCTS, CLUBS, NATIONAL_TEAMS),
    [qParam]
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSearchParams(input.trim() ? { q: input.trim() } : {});
  };

  return (
    <div className="min-h-screen bg-[#08111E] pt-24 pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <header className="border-b border-white/[0.08] pb-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E65A5A]">
            Smart Kit Search
          </p>
          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Search club, player, country or jersey..."
                className="h-14 w-full rounded-xl border border-white/15 bg-[#101F35] pl-12 pr-4 font-display text-2xl font-bold uppercase tracking-wide text-[#F0ECE1] placeholder:text-zinc-500 focus:border-[#E65A5A] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-14 rounded-xl bg-[#E65A5A] px-8 font-display text-xl font-black uppercase tracking-wider text-[#08111E]"
            >
              Search
            </button>
          </form>
        </header>

        {qParam ? (
          <div className="mt-10 space-y-12">
            {results.clubs.length > 0 && (
              <section>
                <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
                  Matching Clubs
                </h2>
                <div className="mt-4 flex flex-wrap gap-3">
                  {results.clubs.map((c) => (
                    <Link
                      key={c.slug}
                      to={`/clubs/${c.slug}`}
                      className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#112138] px-4 py-3 hover:border-[#E65A5A]"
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
                        <p className="font-display text-xl font-bold uppercase text-[#F0ECE1]">
                          {c.name}
                        </p>
                        <p className="text-xs text-zinc-400">{c.league}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <section>
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
                Matching Jerseys ({results.products.length})
              </h2>
              {results.products.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-12 text-center">
                  <p className="font-display text-3xl font-bold uppercase text-[#F0ECE1]">
                    No jerseys found for “{qParam}”
                  </p>
                  <p className="mt-2 text-sm text-zinc-400">
                    Try searching “Real Madrid”, “Ronaldo”, “Portugal”, “retro Milan”, or “South
                    Africa”.
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {results.products.map((p) => (
                    <ProductCard key={p.id} product={p} variant={p.isRetro ? 'vault' : 'standard'} />
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          <div className="mt-10">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
              Try Popular Queries
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {['Real Madrid', 'Ronaldo', 'Portugal', 'United', 'retro Milan', 'Barcelona away', 'South Africa'].map(
                (sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setInput(sample);
                      setSearchParams({ q: sample });
                    }}
                    className="border border-white/12 bg-white/[0.04] px-4 py-2 font-mono text-xs uppercase tracking-wider text-zinc-200 hover:border-[#E65A5A] hover:text-[#E65A5A]"
                  >
                    {sample}
                  </button>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
