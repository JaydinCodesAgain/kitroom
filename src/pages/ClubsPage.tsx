import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { LEAGUES } from '../data/leagues';
import { CLUBS } from '../data/clubs';
import { JERSEY_PRODUCTS } from '../data/products';
import { ClubCrest } from '../components/ui/ClubCrest';

export default function ClubsPage() {
  const [selectedLeague, setSelectedLeague] = useState<string>('all');

  const visibleClubs =
    selectedLeague === 'all' ? CLUBS : CLUBS.filter((c) => c.leagueSlug === selectedLeague);

  const activeLeagueObj = LEAGUES.find((l) => l.slug === selectedLeague);

  return (
    <div className="min-h-screen bg-[#08111E] pt-24 pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <header className="border-b border-white/[0.08] pb-10">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E65A5A]">
            European & Global Football Clubs
          </p>
          <h1 className="mt-2 font-display text-6xl font-black uppercase leading-none text-[#F0ECE1] sm:text-8xl">
            CHOOSE YOUR CLUB
          </h1>
          <p className="mt-4 max-w-xl text-base text-zinc-400">
            Select a league to reveal its clubs. Enter any club room to explore Home, Away, Third,
            Retro, and Training releases.
          </p>

          {/* Architectural Underline League Selector */}
          <div className="no-scrollbar mt-8 flex flex-nowrap gap-6 overflow-x-auto border-b border-white/[0.08]">
            <button
              type="button"
              onClick={() => setSelectedLeague('all')}
              className={`relative shrink-0 pb-3.5 font-mono text-xs uppercase tracking-[0.16em] transition-colors ${
                selectedLeague === 'all' ? 'text-[#F0ECE1]' : 'text-zinc-500 hover:text-zinc-200'
              }`}
            >
              All Leagues ({CLUBS.length})
              {selectedLeague === 'all' && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#E65A5A]" />
              )}
            </button>
            {LEAGUES.map((league) => (
              <button
                key={league.slug}
                type="button"
                onClick={() => setSelectedLeague(league.slug)}
                className={`relative shrink-0 pb-3.5 font-mono text-xs uppercase tracking-[0.16em] transition-colors ${
                  selectedLeague === league.slug
                    ? 'text-[#F0ECE1]'
                    : 'text-zinc-500 hover:text-zinc-200'
                }`}
              >
                {league.name}
                {selectedLeague === league.slug && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#E65A5A]" />
                )}
              </button>
            ))}
          </div>

          {activeLeagueObj && (
            <p className="mt-4 font-editorial text-xl italic text-zinc-300">
              {activeLeagueObj.name} ({activeLeagueObj.country}) — {activeLeagueObj.tagline}
            </p>
          )}
        </header>

        <motion.div layout className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleClubs.map((club, idx) => {
            const kitCount = JERSEY_PRODUCTS.filter((p) => p.clubSlug === club.slug).length;
            return (
              <motion.div
                key={club.slug}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.03 }}
              >
                <Link
                  to={`/clubs/${club.slug}`}
                  className="group relative flex h-full flex-col justify-between border border-white/[0.08] bg-[#0F1D31] p-6 transition-colors duration-200 hover:border-white/30"
                >
                  <div
                    className="absolute inset-x-0 top-0 h-[2px]"
                    style={{ backgroundColor: club.primaryColor }}
                  />

                  <div className="relative z-10">
                    <div className="flex items-start justify-between">
                      <ClubCrest
                        monogram={club.crestMonogram}
                        primaryColor={club.primaryColor}
                        secondaryColor={club.secondaryColor}
                        accentColor={club.accentColor}
                        shape={club.crestShape}
                        crestUrl={club.crestUrl}
                        size={64}
                      />
                      <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-colors group-hover:text-[#E65A5A]" />
                    </div>

                    <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                      {club.league} · {club.city}, {club.country}
                    </p>
                    <h2 className="mt-1 font-display text-4xl font-black uppercase tracking-wide text-[#F0ECE1] group-hover:text-[#E65A5A]">
                      {club.name}
                    </h2>
                    <p className="mt-1 font-editorial text-xl italic text-zinc-300">
                      {club.nickname}
                    </p>
                    <p className="mt-3 text-sm text-zinc-400">{club.heritageQuote}</p>
                  </div>

                  <div className="relative z-10 mt-6 flex items-center justify-between border-t border-white/[0.07] pt-4">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-2.5 w-8 rounded-full"
                        style={{ backgroundColor: club.primaryColor }}
                      />
                      <span
                        className="h-2.5 w-4 rounded-full"
                        style={{ backgroundColor: club.secondaryColor }}
                      />
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: club.accentColor }}
                      />
                    </div>
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                      {kitCount} {kitCount === 1 ? 'Kit' : 'Kits'} · {club.stadium}
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
