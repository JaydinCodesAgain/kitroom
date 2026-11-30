import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { NATIONAL_TEAMS } from '../data/nationalTeams';
import { JERSEY_PRODUCTS } from '../data/products';
import { Continent } from '../types/models';
import { ProductCard } from '../components/product/ProductCard';
import { ClubCrest } from '../components/ui/ClubCrest';

const CONTINENTS: ('All' | Continent)[] = [
  'All',
  'Africa',
  'Europe',
  'South America',
  'North America',
  'Asia',
];

export default function NationalTeamsPage() {
  const [searchParams] = useSearchParams();
  const [continent, setContinent] = useState<'All' | Continent>('All');
  const [selectedTeamSlug, setSelectedTeamSlug] = useState<string>('');

  useEffect(() => {
    const t = searchParams.get('team');
    if (t) setSelectedTeamSlug(t);
  }, [searchParams]);

  const saProducts = JERSEY_PRODUCTS.filter((p) => p.clubSlug === 'south-africa');

  const visibleTeams = NATIONAL_TEAMS.filter(
    (t) => continent === 'All' || t.continent === continent
  );

  const visibleProducts = JERSEY_PRODUCTS.filter((p) => {
    if (!p.isNationalTeam) return false;
    if (selectedTeamSlug) return p.clubSlug === selectedTeamSlug;
    if (continent === 'All') return true;
    return p.continent === continent;
  });

  return (
    <div className="min-h-screen bg-[#08090B] pb-24">
      {/* South Africa Flagship Editorial Hero */}
      <section className="relative overflow-hidden border-b border-[#FFB612]/20 pt-24 pb-16">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 60% 55% at 18% 35%, rgba(0,122,77,0.42), transparent 65%), radial-gradient(ellipse 50% 45% at 80% 35%, rgba(255,182,18,0.22), transparent 65%)',
          }}
        />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FFB612]/35 bg-[#007A4D]/25 px-3.5 py-1.5">
                <span className="h-2 w-2 rounded-full bg-[#FFB612]" />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FFE294]">
                  Home Nation Spotlight · South Africa
                </span>
              </div>
              <h1 className="mt-4 font-display text-6xl font-black uppercase leading-[0.9] text-[#F4F5F2] sm:text-8xl">
                NATIONAL
                <span className="block text-[#FFB612]">COLOURS.</span>
              </h1>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-zinc-300">
                Built on the pulse of South African football—Protea emerald, Jozi gold, and the
                immortal 1996 champions silhouette—alongside the iconic strips of global football.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/product/rsa-home-26"
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#FFB612] px-6 font-display text-lg font-black uppercase tracking-wider text-[#08090B] hover:bg-[#ffc642]"
                >
                  Shop Bafana Home <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/product/retro-rsa-96"
                  className="inline-flex h-12 items-center gap-2 rounded-lg border border-[#007A4D] bg-[#007A4D]/20 px-6 font-display text-lg font-bold uppercase tracking-wider text-[#F4F5F2] hover:bg-[#007A4D]/35"
                >
                  1996 Champions Vault
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-[#FFB612]/25">
                <img
                  src="/images/south-africa-editorial.jpg"
                  alt="South Africa national football jersey campaign"
                  className="aspect-[16/9] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08090B]/90 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FFB612]">
                      FNB Stadium · Johannesburg
                    </p>
                    <p className="font-display text-3xl font-black uppercase text-white">
                      SOUTH AFRICA 2026/27 & 1996 ARCHIVE
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 md:grid-cols-3">
            {saProducts.map((p) => (
              <ProductCard key={p.id} product={p} variant={p.isRetro ? 'vault' : 'standard'} />
            ))}
          </div>
        </div>
      </section>

      {/* Global Confederation Explorer */}
      <section className="mx-auto max-w-[1440px] px-4 pt-16 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-5 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#C8FF00]">
              Filter by Continent
            </p>
            <h2 className="mt-2 font-display text-5xl font-black uppercase text-[#F4F5F2]">
              WORLD FEDERATIONS
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {CONTINENTS.map((c) => {
              const active = continent === c && !selectedTeamSlug;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setContinent(c);
                    setSelectedTeamSlug('');
                  }}
                  className={`rounded-full px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? 'bg-[#C8FF00] font-semibold text-[#08090B]'
                      : 'border border-white/12 text-zinc-300 hover:border-white/30'
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>

        {/* Nation Selector Pills */}
        <div className="mt-7 flex flex-wrap gap-2.5">
          {visibleTeams.map((team) => {
            const active = selectedTeamSlug === team.slug;
            return (
              <button
                key={team.slug}
                type="button"
                onClick={() => setSelectedTeamSlug(active ? '' : team.slug)}
                className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                  active
                    ? 'border-[#C8FF00] bg-[#C8FF00]/10 text-white'
                    : 'border-white/[0.08] bg-[#0F1218] text-zinc-300 hover:border-white/25'
                }`}
              >
                <ClubCrest
                  monogram={team.crestMonogram}
                  primaryColor={team.primaryColor}
                  secondaryColor={team.secondaryColor}
                  accentColor={team.accentColor}
                  shape="shield"
                  crestUrl={team.crestUrl}
                  size={30}
                />
                <div>
                  <p className="font-display text-lg font-bold uppercase leading-none text-[#F4F5F2]">
                    {team.name}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    {team.continent}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Filtered National Team Kits */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              variant={product.isRetro ? 'vault' : 'standard'}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
