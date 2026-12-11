import type { MoodTag } from '../types';

export interface MoodChipOption {
  id: string;
  label: string;
  emoji: string;
  tags: MoodTag[];
  hinglish: string;
}

export const MOOD_CHIPS: MoodChipOption[] = [
  {
    id: 'homesick',
    label: 'Homesick',
    emoji: '🏡',
    tags: ['homesick'],
    hinglish: 'Ghar ki yaad?',
  },
  {
    id: 'exam',
    label: 'Exam stress',
    emoji: '📚',
    tags: ['exam', 'comfort'],
    hinglish: 'Padhai fuel',
  },
  {
    id: 'celebrating',
    label: 'Celebrating',
    emoji: '🎉',
    tags: ['celebrating'],
    hinglish: 'Treat banti hai',
  },
  {
    id: 'broke',
    label: 'Broke but hungry',
    emoji: '🪙',
    tags: ['broke'],
    hinglish: 'Month-end mode',
  },
  {
    id: 'latenight',
    label: 'Late night',
    emoji: '🌙',
    tags: ['latenight'],
    hinglish: '2 AM cravings',
  },
  {
    id: 'comfort',
    label: 'Comfort',
    emoji: '🍲',
    tags: ['comfort'],
    hinglish: 'Dil ko sukoon',
  },
  {
    id: 'spicy',
    label: 'Craving spicy',
    emoji: '🌶️',
    tags: ['spicy'],
    hinglish: 'Full teekha',
  },
];

export const MOOD_TAG_LABELS: Record<MoodTag, string> = {
  homesick: 'Homesick',
  exam: 'Exam stress',
  celebrating: 'Celebrating',
  broke: 'Pocket-friendly',
  latenight: 'Late night',
  comfort: 'Comfort',
  spicy: 'Spicy',
};
