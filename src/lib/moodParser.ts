import type { MoodTag } from '../types';

export interface ParsedMoodResult {
  moods: MoodTag[];
  maxPrice?: number;
  source: 'rules' | 'llm';
}

const KEYWORD_MAP: Record<MoodTag, string[]> = {
  homesick: ['ghar', 'home', 'yaad', 'homesick', 'maa', 'mummy', 'mom', 'bihar', 'native', 'gaon', 'desh'],
  exam: ['exam', 'padhai', 'study', 'stress', 'test', 'viva', 'assignment', 'quiz', 'allnighter'],
  celebrating: ['party', 'treat', 'celebrate', 'celebrating', 'result', 'khushi', 'placed', 'bday', 'birthday'],
  broke: ['sasta', 'cheap', 'budget', 'paise', 'broke', 'month end', 'monthend', 'kam', 'pocket', 'affordable'],
  latenight: ['raat', 'late', 'night', '3am', '2am', '1am', 'midnight', 'neend'],
  comfort: ['comfort', 'warm', 'khichdi', 'sukoon', 'cozy', 'soft', 'tired', 'thak', 'rain'],
  spicy: ['spicy', 'teekha', 'tikha', 'chatpata', 'masaledar', 'mirchi', 'hot', 'masala', 'fiery'],
};

const VALID_MOODS = new Set<MoodTag>([
  'homesick',
  'exam',
  'celebrating',
  'broke',
  'latenight',
  'comfort',
  'spicy',
]);

export function parseMoodRules(rawText: string): ParsedMoodResult {
  const text = rawText.trim().toLowerCase();
  if (!text) {
    return { moods: [], source: 'rules' };
  }

  const found = new Set<MoodTag>();

  for (const [tag, keywords] of Object.entries(KEYWORD_MAP) as [MoodTag, string[]][]) {
    for (const kw of keywords) {
      if (text.includes(kw)) {
        found.add(tag);
        break;
      }
    }
  }

  // Price extraction: "under 100", "below ₹80", "₹80 ke andar", "100 se kam", "< 120"
  let maxPrice: number | undefined;
  const patterns = [
    /(?:under|below|within|less than|max|<)\s*₹?\s*(\d{2,4})/i,
    /₹?\s*(\d{2,4})\s*(?:ke andar|se kam|ke neeche|tak|or less|rupees?)/i,
  ];
  for (const rx of patterns) {
    const match = text.match(rx);
    if (match?.[1]) {
      const val = Number.parseInt(match[1], 10);
      if (!Number.isNaN(val) && val >= 20 && val <= 2000) {
        maxPrice = val;
        break;
      }
    }
  }

  return {
    moods: Array.from(found),
    maxPrice,
    source: 'rules',
  };
}

export async function parseMoodInput(rawText: string): Promise<ParsedMoodResult> {
  const ruleResult = parseMoodRules(rawText);
  const endpoint = import.meta.env.VITE_LLM_ENDPOINT as string | undefined;

  if (!endpoint || !rawText.trim()) {
    return ruleResult;
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 2000);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: rawText }),
      signal: controller.signal,
    });
    if (!res.ok) return ruleResult;
    const data = (await res.json()) as { moods?: string[]; maxPrice?: number };
    const safeMoods = Array.isArray(data.moods)
      ? data.moods.filter((m): m is MoodTag => VALID_MOODS.has(m as MoodTag))
      : [];
    const safeMaxPrice =
      typeof data.maxPrice === 'number' && data.maxPrice > 0 ? data.maxPrice : ruleResult.maxPrice;

    if (safeMoods.length === 0 && safeMaxPrice === undefined) {
      return ruleResult;
    }

    return {
      moods: safeMoods.length > 0 ? safeMoods : ruleResult.moods,
      maxPrice: safeMaxPrice,
      source: 'llm',
    };
  } catch {
    return ruleResult;
  } finally {
    window.clearTimeout(timer);
  }
}
