import type { TwinProfile } from '../types/game';

export interface BadgeDefinition {
  id: string;
  title: string;
  descriptionFr: string;
  symbol: 'stamp' | 'coffee' | 'plane' | 'tag' | 'pen' | 'bolt' | 'stars' | 'book' | 'trophy' | 'crown';
  color: string;
  bg: string;
}

export const BADGES: BadgeDefinition[] = [
  {
    id: 'first-passport',
    title: 'Premier Tampon',
    descriptionFr: 'Terminer un premier micro-scénario à Londres.',
    symbol: 'stamp',
    color: '#0F766E',
    bg: '#E6F4F1',
  },
  {
    id: 'london-barista',
    title: 'London Barista',
    descriptionFr: 'Commander avec politesse au café de Soho.',
    symbol: 'coffee',
    color: '#7C4A26',
    bg: '#F7EEE6',
  },
  {
    id: 'airport-pro',
    title: 'Airport Pro',
    descriptionFr: 'Gérer une valise perdue à Heathrow sans paniquer.',
    symbol: 'plane',
    color: '#2C4A7A',
    bg: '#EBF0F7',
  },
  {
    id: 'market-negotiator',
    title: 'Market Negotiator',
    descriptionFr: 'Négocier un prix sympa à Camden Market.',
    symbol: 'tag',
    color: '#C23B5A',
    bg: '#FCECF0',
  },
  {
    id: 'polite-pen',
    title: 'Polite Pro',
    descriptionFr: 'Écrire un message poli et naturel en anglais.',
    symbol: 'pen',
    color: '#3F6A4A',
    bg: '#EEF4EC',
  },
  {
    id: 'zero-hint-hero',
    title: 'Zero-Hint Hero',
    descriptionFr: 'Réussir un scénario entier sans ouvrir d’indice.',
    symbol: 'bolt',
    color: '#B45309',
    bg: '#FDF3E3',
  },
  {
    id: 'three-star-streak',
    title: 'Triple Étoile',
    descriptionFr: 'Obtenir 3 étoiles sur au moins 3 scénarios.',
    symbol: 'stars',
    color: '#9A6B12',
    bg: '#FCF5E1',
  },
  {
    id: 'phrase-collector',
    title: 'Carnet Vivant',
    descriptionFr: 'Collectionner 12 expressions naturelles dans ton Carnet.',
    symbol: 'book',
    color: '#0F766E',
    bg: '#E6F4F1',
  },
  {
    id: 'twin-challenger',
    title: 'Esprit Jumelles',
    descriptionFr: 'Remporter un Défi entre sœurs en local.',
    symbol: 'trophy',
    color: '#C23B5A',
    bg: '#FCECF0',
  },
  {
    id: 'london-explorer',
    title: 'London Explorer',
    descriptionFr: 'Terminer les 8 micro-scénarios du passeport.',
    symbol: 'crown',
    color: '#2C4A7A',
    bg: '#EBF0F7',
  },
];

export function evaluateUnlockedBadges(profile: TwinProfile): string[] {
  const unlocked = new Set<string>(profile.badgeIds);
  const completedEntries = Object.entries(profile.completedScenarios);
  const completedCount = completedEntries.length;

  if (completedCount >= 1) unlocked.add('first-passport');
  if (profile.completedScenarios['london-cafe']) unlocked.add('london-barista');
  if (profile.completedScenarios['airport-luggage']) unlocked.add('airport-pro');
  if (profile.completedScenarios['camden-bargain']) unlocked.add('market-negotiator');
  if (profile.completedScenarios['polite-message']) unlocked.add('polite-pen');

  if (completedEntries.some(([, prog]) => prog.zeroHintCompleted)) {
    unlocked.add('zero-hint-hero');
  }

  const threeStarCount = completedEntries.filter(([, prog]) => prog.bestStars >= 3).length;
  if (threeStarCount >= 3) unlocked.add('three-star-streak');

  if (profile.unlockedPhrases.length >= 12) unlocked.add('phrase-collector');
  if (profile.challengeWins >= 1) unlocked.add('twin-challenger');
  if (completedCount >= 8) unlocked.add('london-explorer');

  return BADGES.filter((b) => unlocked.has(b.id)).map((b) => b.id);
}
