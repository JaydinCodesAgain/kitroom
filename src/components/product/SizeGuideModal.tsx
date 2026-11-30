import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Ruler, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const SIZE_ROWS = [
  { size: 'S', chestCm: '88 – 96', lengthCm: '70', waistCm: '76 – 83', bodyNote: '165 – 174 cm' },
  { size: 'M', chestCm: '96 – 104', lengthCm: '72', waistCm: '84 – 91', bodyNote: '174 – 181 cm' },
  { size: 'L', chestCm: '104 – 112', lengthCm: '75', waistCm: '92 – 99', bodyNote: '180 – 187 cm' },
  { size: 'XL', chestCm: '112 – 122', lengthCm: '78', waistCm: '100 – 109', bodyNote: '186 – 193 cm' },
  { size: 'XXL', chestCm: '122 – 132', lengthCm: '81', waistCm: '110 – 120', bodyNote: '190+ cm' },
];

export function SizeGuideModal() {
  const { isSizeGuideOpen, setSizeGuideOpen } = useStore();
  const [height, setHeight] = useState(180);
  const [weight, setWeight] = useState(78);
  const [fitPref, setFitPref] = useState<'fan' | 'player'>('fan');

  const recommendedSize = (() => {
    let idx = 1; // M
    if (weight < 66 && height < 174) idx = 0;
    else if (weight < 76 && height < 181) idx = 1;
    else if (weight < 88 && height < 188) idx = 2;
    else if (weight < 100) idx = 3;
    else idx = 4;
    if (fitPref === 'player' && idx < 4) idx += 1;
    return SIZE_ROWS[idx].size;
  })();

  return (
    <AnimatePresence>
      {isSizeGuideOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setSizeGuideOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="KIT LOCKER Size Guide"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/12 bg-[#0C0E13] p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#C8FF00]">
                  <Ruler className="h-3.5 w-3.5" />
                  Tailored Fit Intelligence
                </p>
                <h2 className="mt-1 font-display text-3xl font-black uppercase tracking-wide text-[#F4F5F2]">
                  KIT LOCKER SIZE GUIDE
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:border-white/30 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Fan Fit vs Player Fit Comparison */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C8FF00]">
                  Fan Version · Stadium Fit
                </span>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  Relaxed everyday silhouette built for stands, streets, and layering. Embroidered
                  club crest and breathable interlock fabric. True to your regular t-shirt size.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C8FF00]">
                  Player Version · Athletic Match Fit
                </span>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  Identical slim athletic cut worn on the pitch. Featherweight engineered jacquard
                  mesh and heat-sealed crest. <strong>Size up one size</strong> if you prefer extra
                  breathing room.
                </p>
              </div>
            </div>

            {/* Quick Interactive Fit Recommender */}
            <div className="mt-6 rounded-xl border border-[#C8FF00]/25 bg-[#C8FF00]/[0.04] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-zinc-200">
                  Quick Fit Finder
                </span>
                <span className="font-mono text-xs text-[#C8FF00]">
                  Recommended: <strong className="text-base">{recommendedSize}</strong>
                </span>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <label className="block text-xs text-zinc-400">
                  Height ({height} cm)
                  <input
                    type="range"
                    min={155}
                    max={205}
                    value={height}
                    onChange={(e) => setHeight(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#C8FF00]"
                  />
                </label>
                <label className="block text-xs text-zinc-400">
                  Weight ({weight} kg)
                  <input
                    type="range"
                    min={52}
                    max={120}
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="mt-1.5 w-full accent-[#C8FF00]"
                  />
                </label>
                <div className="text-xs text-zinc-400">
                  Version
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFitPref('fan')}
                      className={`rounded py-1.5 font-mono text-[11px] uppercase ${
                        fitPref === 'fan'
                          ? 'bg-[#C8FF00] font-semibold text-[#08090B]'
                          : 'border border-white/10 text-zinc-300'
                      }`}
                    >
                      Fan
                    </button>
                    <button
                      type="button"
                      onClick={() => setFitPref('player')}
                      className={`rounded py-1.5 font-mono text-[11px] uppercase ${
                        fitPref === 'player'
                          ? 'bg-[#C8FF00] font-semibold text-[#08090B]'
                          : 'border border-white/10 text-zinc-300'
                      }`}
                    >
                      Player
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Measurements Table */}
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                    <th className="py-3 pr-4">Size</th>
                    <th className="py-3 pr-4">Chest (cm)</th>
                    <th className="py-3 pr-4">Length (cm)</th>
                    <th className="py-3 pr-4">Waist (cm)</th>
                    <th className="py-3">Rec. Height</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-zinc-200">
                  {SIZE_ROWS.map((row) => (
                    <tr
                      key={row.size}
                      className={row.size === recommendedSize ? 'bg-[#C8FF00]/[0.08]' : ''}
                    >
                      <td className="py-3 pr-4 font-display text-lg font-bold text-[#F4F5F2]">
                        {row.size}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs">{row.chestCm}</td>
                      <td className="py-3 pr-4 font-mono text-xs">{row.lengthCm}</td>
                      <td className="py-3 pr-4 font-mono text-xs">{row.waistCm}</td>
                      <td className="py-3 font-mono text-xs text-zinc-400">{row.bodyNote}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
