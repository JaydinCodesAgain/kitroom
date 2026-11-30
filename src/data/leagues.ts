import { League } from '../types/models';

export const LEAGUES: League[] = [
  {
    id: 'premier-league',
    slug: 'premier-league',
    name: 'Premier League',
    country: 'England',
    tagline: 'Floodlights, rain, and relentless tempo.',
    accentColor: '#A855F7',
  },
  {
    id: 'la-liga',
    slug: 'la-liga',
    name: 'La Liga',
    country: 'Spain',
    tagline: 'Technical mastery under Mediterranean nights.',
    accentColor: '#F59E0B',
  },
  {
    id: 'serie-a',
    slug: 'serie-a',
    name: 'Serie A',
    country: 'Italy',
    tagline: 'Cathedral stadiums and tailored football fashion.',
    accentColor: '#38BDF8',
  },
  {
    id: 'bundesliga',
    slug: 'bundesliga',
    name: 'Bundesliga',
    country: 'Germany',
    tagline: 'Walls of noise and electric counter-attacks.',
    accentColor: '#EF4444',
  },
  {
    id: 'ligue-1',
    slug: 'ligue-1',
    name: 'Ligue 1',
    country: 'France',
    tagline: 'Parisian couture meets raw street flair.',
    accentColor: '#C8FF00',
  },
];
