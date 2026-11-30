import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { JERSEY_PRODUCTS } from '../data/products';
import { RetroDecade } from '../types/models';
import { ProductCard } from '../components/product/ProductCard';

const DECADES: { id: RetroDecade; title: string; eraNote: string }[] = [
  {
    id: '1980s',
    title: '1980s',
    eraNote: 'Geometric jacquards, European dynasties, and iconic V-neck silhouettes.',
  },
  {
    id: '1990s',
    title: '1990s',
    eraNote: 'Fold-down polo collars, Johannesburg 1996 gold, and unforgettable stoppage time.',
  },
  {
    id: '2000s',
    title: '2000s',
    eraNote: 'Highbury invincibles, white silk in Athens, and the peak of European artistry.',
  },
  {
    id: '2010s',
    title: '2010s',
    eraNote: 'Milan trebles and the 116th minute under Soccer City floodlights.',
  },
];

export default function RetroVaultPage() {
  const [searchParams] = useSearchParams();
  const [selectedDecade, setSelectedDecade] = useState<'ALL' | RetroDecade>('ALL');

  useEffect(() => {
    const d = searchParams.get('decade') as RetroDecade | null;
    if (d && ['1980s', '1990s', '2000s', '2010s'].includes(d)) {
      setSelectedDecade(d);
    }
  }, [searchParams]);

  const retroProducts = JERSEY_PRODUCTS.filter((p) => p.isRetro);

  const visibleDecades =
    selectedDecade === 'ALL' ? DECADES : DECADES.filter((d) => d.id === selectedDecade);

  return (
    <div className="relative min-h-screen bg-[#0C0A08] pb-24">
      <div className="vault-grain pointer-events-none fixed inset-0 z-0 opacity-[0.055]" />

      {/* Warm Archival Vault Header */}
      <section className="relative z-10 overflow-hidden border-b border-[#D6A566]/20 pt-24 pb-16">
        <div className="pointer-events-none absolute inset-0">
          <img
            src="/images/retro-vault-editorial.jpg"
            alt=""
            className="h-full w-full object-cover opacity-30 sepia-[0.25]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C0A08] via-[#0C0A08]/80 to-[#0C0A08]/60" />
        </div>

        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#D6A566]">
            KIT LOCKER Archival Collection · Curated Reissues
          </p>
          <h1 className="mt-3 font-display text-7xl font-black uppercase leading-none text-[#F7F1E8] sm:text-9xl">
            THE VAULT
          </h1>
          <p className="mt-3 font-editorial text-3xl italic text-[#E7CBA0] sm:text-4xl">
            Some shirts are bigger than the game.
          </p>

          {/* Decade Underline Navigation */}
          <div className="no-scrollbar mt-10 flex flex-nowrap gap-6 overflow-x-auto border-b border-[#D6A566]/20">
            <button
              type="button"
              onClick={() => setSelectedDecade('ALL')}
              className={`relative shrink-0 pb-3.5 font-mono text-xs uppercase tracking-[0.18em] transition-colors ${
                selectedDecade === 'ALL'
                  ? 'text-[#F7F1E8]'
                  : 'text-[#B59F82] hover:text-[#F7F1E8]'
              }`}
            >
              All Decades ({retroProducts.length})
              {selectedDecade === 'ALL' && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#D6A566]" />
              )}
            </button>
            {DECADES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDecade(d.id)}
                className={`relative shrink-0 pb-3.5 font-mono text-xs uppercase tracking-[0.18em] transition-colors ${
                  selectedDecade === d.id
                    ? 'text-[#F7F1E8]'
                    : 'text-[#B59F82] hover:text-[#F7F1E8]'
                }`}
              >
                {d.title}
                {selectedDecade === d.id && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#D6A566]" />
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Organised Decade Collections */}
      <div className="relative z-10 mx-auto max-w-[1440px] space-y-20 px-4 pt-16 sm:px-6 lg:px-10">
        {visibleDecades.map((decade) => {
          const items = retroProducts.filter((p) => p.retroDecade === decade.id);
          return (
            <section key={decade.id}>
              <div className="flex flex-col justify-between gap-3 border-b border-[#D6A566]/20 pb-5 sm:flex-row sm:items-end">
                <div>
                  <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#D6A566]">
                    Archive Chapter
                  </span>
                  <h2 className="mt-1 font-display text-5xl font-black uppercase text-[#F7F1E8] sm:text-6xl">
                    {decade.title}
                  </h2>
                </div>
                <p className="max-w-md font-editorial text-xl italic text-[#D9C4A7]">
                  {decade.eraNote}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-6 lg:grid-cols-3">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} variant="vault" />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
