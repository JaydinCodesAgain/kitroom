import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getClubBySlug } from '../data/clubs';
import { JERSEY_PRODUCTS } from '../data/products';
import { ClubCrest } from '../components/ui/ClubCrest';
import { ProductCard } from '../components/product/ProductCard';
import { KitType } from '../types/models';

const KIT_SECTIONS: { key: KitType; title: string; subtitle: string }[] = [
  { key: 'Home', title: 'Home Kits', subtitle: 'The primary stadium colours.' },
  { key: 'Away', title: 'Away Kits', subtitle: 'Engineered for hostile away nights.' },
  { key: 'Third', title: 'Third Kits', subtitle: 'Experimental silhouettes and terrace statements.' },
  { key: 'Retro', title: 'Retro Shirts', subtitle: 'Archival vault classics from defining eras.' },
  { key: 'Training', title: 'Training Gear', subtitle: 'Lightweight pitch preparation essentials.' },
];

export default function ClubDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const club = slug ? getClubBySlug(slug) : undefined;

  if (!club) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 pt-24 text-center">
        <h1 className="font-display text-5xl font-black uppercase text-[#F4F5F2]">
          Club Room Not Found
        </h1>
        <Link
          to="/clubs"
          className="mt-6 rounded-lg bg-[#C8FF00] px-6 py-3 font-display text-lg font-extrabold uppercase text-[#08090B]"
        >
          Back to Club Explorer
        </Link>
      </div>
    );
  }

  const clubProducts = JERSEY_PRODUCTS.filter((p) => p.clubSlug === club.slug);

  return (
    <div className="min-h-screen bg-[#08090B] pb-24">
      {/* Club Atmospheric Header */}
      <section className="relative overflow-hidden border-b border-white/[0.08] pt-28 pb-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            background: `radial-gradient(ellipse 70% 60% at 22% 30%, ${club.primaryColor}55, transparent 65%), radial-gradient(ellipse 45% 50% at 85% 40%, ${club.accentColor}26, transparent 65%)`,
          }}
        />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <Link
            to="/clubs"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-zinc-400 transition-colors hover:text-[#C8FF00]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Clubs
          </Link>

          <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <ClubCrest
                monogram={club.crestMonogram}
                primaryColor={club.primaryColor}
                secondaryColor={club.secondaryColor}
                accentColor={club.accentColor}
                shape={club.crestShape}
                crestUrl={club.crestUrl}
                size={96}
              />
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-300">
                  {club.city}, {club.country} · {club.league}
                </p>
                <h1 className="mt-1 font-display text-6xl font-black uppercase leading-none text-[#F4F5F2] sm:text-8xl">
                  {club.name}
                </h1>
                <p className="mt-2 font-editorial text-2xl italic text-[#C8FF00] sm:text-3xl">
                  {club.nickname}
                </p>
              </div>
            </div>

            <div className="max-w-sm border-l border-white/15 pl-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                {club.stadium} · Founded {club.founded}
              </p>
              <p className="mt-2 text-sm text-zinc-300">{club.heritageQuote}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Sections: Home, Away, Third, Retro, Training */}
      <div className="mx-auto max-w-[1440px] space-y-16 px-4 pt-14 sm:px-6 lg:px-10">
        {KIT_SECTIONS.map((section) => {
          const items = clubProducts.filter((p) => p.kitType === section.key);
          return (
            <section key={section.key}>
              <div className="flex flex-wrap items-end justify-between gap-2 border-b border-white/[0.07] pb-4">
                <div>
                  <h2 className="font-display text-4xl font-black uppercase tracking-wide text-[#F4F5F2]">
                    {section.title}
                  </h2>
                  <p className="text-sm text-zinc-400">{section.subtitle}</p>
                </div>
                <span className="font-mono text-xs uppercase tracking-widest text-zinc-500">
                  {items.length} {items.length === 1 ? 'Release' : 'Releases'}
                </span>
              </div>

              {items.length > 0 ? (
                <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
                  {items.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      variant={product.isRetro ? 'vault' : 'standard'}
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-xl border border-dashed border-white/10 bg-white/[0.015] p-6 sm:flex-row sm:items-center">
                  <p className="text-sm text-zinc-400">
                    Next {club.shortName} {section.title.toLowerCase()} allocation arriving in the
                    upcoming drop window.
                  </p>
                  <Link
                    to="/shop"
                    className="font-mono text-xs uppercase tracking-[0.16em] text-[#C8FF00] hover:underline"
                  >
                    Browse All Kits →
                  </Link>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
