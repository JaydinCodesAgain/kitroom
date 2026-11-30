import { Club, NationalTeam, Product } from '../types/models';

/**
 * Computes bounded Levenshtein distance for typo-tolerant search.
 */
export function levenshtein(a: string, b: string): number {
  const s = a.toLowerCase();
  const t = b.toLowerCase();
  if (s === t) return 0;
  if (s.length === 0) return t.length;
  if (t.length === 0) return s.length;

  const prev = new Array<number>(t.length + 1);
  const curr = new Array<number>(t.length + 1);
  for (let j = 0; j <= t.length; j++) prev[j] = j;

  for (let i = 1; i <= s.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= t.length; j++) prev[j] = curr[j];
  }
  return prev[t.length];
}

function tokenMatchScore(queryToken: string, haystackTokens: string[]): number {
  let best = 0;
  for (const word of haystackTokens) {
    if (!word) continue;
    if (word === queryToken) return 100;
    if (word.startsWith(queryToken)) {
      best = Math.max(best, 85);
      continue;
    }
    if (word.includes(queryToken) && queryToken.length >= 3) {
      best = Math.max(best, 72);
      continue;
    }
    if (queryToken.length >= 4 && Math.abs(word.length - queryToken.length) <= 2) {
      const dist = levenshtein(queryToken, word);
      const maxAllowed = queryToken.length >= 6 ? 2 : 1;
      if (dist <= maxAllowed) {
        best = Math.max(best, 65 - dist * 12);
      }
    }
  }
  return best;
}

export interface SearchResults {
  products: Product[];
  clubs: Club[];
  countries: NationalTeam[];
  players: { name: string; team: string; productId: string }[];
}

const SYNONYMS: Record<string, string[]> = {
  united: ['manchester united', 'red devils', 'man utd'],
  barca: ['fc barcelona', 'barcelona', 'blaugrana'],
  madrid: ['real madrid', 'los blancos'],
  milan: ['ac milan', 'inter milan', 'rossoneri', 'nerazzurri'],
  bayern: ['bayern munich', 'bavaria'],
  bafana: ['south africa', 'mzansi'],
  mzansi: ['south africa', 'bafana'],
  gunners: ['arsenal'],
  reds: ['liverpool'],
  juve: ['juventus'],
  psg: ['paris saint-germain', 'paris'],
  vintage: ['retro', 'vault', 'classic'],
  classic: ['retro', 'vault'],
};

function expandTokens(raw: string): string[] {
  const base = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  return base;
}

export function performSmartSearch(
  query: string,
  products: Product[],
  clubs: Club[],
  nationalTeams: NationalTeam[]
): SearchResults {
  const cleaned = query.trim().toLowerCase();
  if (!cleaned) {
    return { products: [], clubs: [], countries: [], players: [] };
  }

  const queryTokens = expandTokens(cleaned);

  // Score products
  const scoredProducts = products
    .filter((p) => !p.isAccessory)
    .map((p) => {
      const searchableParts = [
        p.name,
        p.club,
        p.league,
        p.country,
        p.season,
        p.kitType,
        p.isRetro ? 'retro vintage vault classic' : 'current new',
        p.retroDecade ?? '',
        ...p.tags,
        ...p.associatedPlayers,
      ];
      const combined = searchableParts.join(' ').toLowerCase();
      const haystackTokens = expandTokens(combined);

      let total = 0;
      let matchedTokens = 0;

      for (const qt of queryTokens) {
        let tokenBest = tokenMatchScore(qt, haystackTokens);
        const syns = SYNONYMS[qt];
        if (syns) {
          for (const syn of syns) {
            if (combined.includes(syn)) {
              tokenBest = Math.max(tokenBest, 90);
            }
          }
        }
        if (tokenBest > 0) {
          matchedTokens++;
          total += tokenBest;
        }
      }

      // Bonus for exact phrase containment
      if (combined.includes(cleaned)) total += 55;
      // Penalize if multi-word query matched fewer than all tokens
      if (queryTokens.length > 1 && matchedTokens < queryTokens.length) {
        total *= 0.45;
      }

      return { item: p, score: matchedTokens > 0 ? total : 0 };
    })
    .filter((entry) => entry.score >= 45)
    .sort((a, b) => b.score - a.score || b.item.popularity - a.item.popularity)
    .map((e) => e.item);

  // Score clubs
  const scoredClubs = clubs
    .map((c) => {
      const hay = expandTokens(`${c.name} ${c.shortName} ${c.nickname} ${c.city} ${c.country} ${c.league}`);
      let score = 0;
      for (const qt of queryTokens) {
        let s = tokenMatchScore(qt, hay);
        if (SYNONYMS[qt]?.some((syn) => c.name.toLowerCase().includes(syn))) {
          s = Math.max(s, 95);
        }
        score += s;
      }
      return { item: c, score };
    })
    .filter((e) => e.score >= 55)
    .sort((a, b) => b.score - a.score)
    .map((e) => e.item);

  // Score national teams / countries
  const scoredCountries = nationalTeams
    .map((nt) => {
      const hay = expandTokens(`${nt.name} ${nt.nickname} ${nt.country} ${nt.continent}`);
      let score = 0;
      for (const qt of queryTokens) {
        let s = tokenMatchScore(qt, hay);
        if (SYNONYMS[qt]?.some((syn) => nt.name.toLowerCase().includes(syn))) {
          s = Math.max(s, 95);
        }
        score += s;
      }
      return { item: nt, score };
    })
    .filter((e) => e.score >= 55)
    .sort((a, b) => b.score - a.score)
    .map((e) => e.item);

  // Score players across products
  const seenPlayers = new Set<string>();
  const playerMatches: { name: string; team: string; productId: string; score: number }[] = [];

  for (const p of products) {
    for (const playerName of p.associatedPlayers) {
      const key = `${playerName.toLowerCase()}-${p.club.toLowerCase()}`;
      if (seenPlayers.has(key)) continue;
      const hay = expandTokens(`${playerName} ${p.club} ${p.country}`);
      let score = 0;
      for (const qt of queryTokens) {
        score += tokenMatchScore(qt, hay);
      }
      if (score >= 60) {
        seenPlayers.add(key);
        playerMatches.push({
          name: playerName,
          team: p.club,
          productId: p.id,
          score,
        });
      }
    }
  }

  playerMatches.sort((a, b) => b.score - a.score);

  return {
    products: scoredProducts,
    clubs: scoredClubs.slice(0, 5),
    countries: scoredCountries.slice(0, 5),
    players: playerMatches.slice(0, 5).map(({ name, team, productId }) => ({
      name,
      team,
      productId,
    })),
  };
}
