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
    <div className="min-h-screen bg-[#08090B] pt-24 pb-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <header className="border-b border-white/[0.08] pb-10">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#C8FF00]">
            European & Global Football Clubs
          </p>
          <h1 className="mt-2 font-display text-6xl font-black uppercase leading-none text-[#F4F5F2] sm:text-8xl">
            CHOOSE YOUR CLUB
          </h1>
          <p className="mt-4 max-w-xl text-base text-zinc-400">
            Select a league to reveal its clubs. Enter any club room to explore Home, Away, Third,
            Retro, and Training releases.
          </p>

          {/* League Selector */}
          <div className="mt-8 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedLeague('all')}
              className={`rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] transition-all ${
                selectedLeague === 'all'
                  ? 'bg-[#C8FF00] font-semibold text-[#08090B]'
                  : 'border border-white/12 text-zinc-300 hover:border-white/30'
              }`}
            >
              All Leagues ({CLUBS.length})
            </button>
            {LEAGUES.map((league) => (
              <button
                key={league.slug}
                type="button"
                onClick={() => setSelectedLeague(league.slug)}
                className={`rounded-full px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] transition-all ${
                  selectedLeague === league.slug
                    ? 'bg-[#F4F5F2] font-semibold text-[#08090B]'
                    : 'border border-white/12 text-zinc-300 hover:border-white/30'
                }`}
              >
                {league.name}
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
                  className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0E1117] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-white/30"
                >
                  <div
                    className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full opacity-20 blur-3xl transition-opacity duration-300 group-hover:opacity-45"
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
                        size={68}
                      />
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-zinc-400 transition-colors group-hover:border-[#C8FF00] group-hover:text-[#C8FF00]">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>

                    <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                      {club.league} · {club.city}, {club.country}
                    </p>
                    <h2 className="mt-1 font-display text-4xl font-black uppercase tracking-wide text-[#F4F5F2] group-hover:text-[#C8FF00]">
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
