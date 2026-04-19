import axios from 'axios';

const cache = {};

export const translateText = async (text, targetLang) => {
  if (!text || targetLang === 'en') return text;
  const key = `${targetLang}:${text}`;
  if (cache[key]) return cache[key];
  try {
    const res = await axios.get(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${targetLang}`,
      { timeout: 8000 }
    );
    const translated = res.data.responseData.translatedText || text;
    cache[key] = translated;
    return translated;
  } catch {
    return text;
  }
};

export const translateRecipe = async (recipe, targetLang) => {
  if (targetLang === 'en') return recipe;
  const [name, description, ...ingredientNames] = await Promise.all([
    translateText(recipe.name, targetLang),
    translateText(recipe.description, targetLang),
    ...recipe.ingredients.map(i => translateText(i.name, targetLang)),
  ]);
  const translatedSteps = await Promise.all(recipe.steps.map(s => translateText(s, targetLang)));
  return {
    ...recipe,
    name,
    description,
    ingredients: recipe.ingredients.map((ing, i) => ({ ...ing, name: ingredientNames[i] })),
    steps: translatedSteps,
  };
};

export const getCurrentSeason = () => {
  const month = new Date().getMonth() + 1;
  if ([2, 3].includes(month)) return 'Spring';
  if ([4, 5, 6, 7, 8].includes(month)) return 'Summer';
  if ([10, 11].includes(month)) return 'Autumn';
  return 'Winter';
};

export const getHealthClass = (score) => {
  if (score <= 4) return 'health-low';
  if (score <= 7) return 'health-mid';
  return 'health-high';
};

export const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'te', label: 'తెలుగు', flag: '🇮🇳' },
  { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
];

export const REGION_FLAGS = {
  Indian: '🇮🇳', Italian: '🇮🇹', Thai: '🇹🇭', Mexican: '🇲🇽',
  American: '🇺🇸', Japanese: '🇯🇵', European: '🇪🇺', 'Middle Eastern': '🕌',
  Chinese: '🇨🇳', French: '🇫🇷', Greek: '🇬🇷', Spanish: '🇪🇸',
};
