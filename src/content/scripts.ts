export type ScriptId =
  | 'devanagari' | 'roman' | 'urdu' | 'gurmukhi' | 'gujarati' | 'marathi' | 'odia'
  | 'bengali' | 'assamese' | 'tamil' | 'telugu' | 'kannada' | 'malayalam';

export type ScriptInfo = { id: ScriptId; name: string; native: string; lang: string };

export const SCRIPTS: ScriptInfo[] = [
  { id: 'devanagari', name: 'Devanagari', native: 'देवनागरी', lang: 'hi' },
  { id: 'roman', name: 'Roman', native: 'Transliteration', lang: 'en' },
  { id: 'urdu', name: 'Urdu', native: 'اردو', lang: 'ur' },
  { id: 'gurmukhi', name: 'Gurmukhi (Punjabi)', native: 'ਗੁਰਮੁਖੀ', lang: 'pa' },
  { id: 'gujarati', name: 'Gujarati', native: 'ગુજરાતી', lang: 'gu' },
  { id: 'marathi', name: 'Marathi', native: 'मराठी', lang: 'mr' },
  { id: 'odia', name: 'Odia', native: 'ଓଡ଼ିଆ', lang: 'or' },
  { id: 'bengali', name: 'Bengali', native: 'বাংলা', lang: 'bn' },
  { id: 'assamese', name: 'Assamese', native: 'অসমীয়া', lang: 'as' },
  { id: 'tamil', name: 'Tamil', native: 'தமிழ்', lang: 'ta' },
  { id: 'telugu', name: 'Telugu', native: 'తెలుగు', lang: 'te' },
  { id: 'kannada', name: 'Kannada', native: 'ಕನ್ನಡ', lang: 'kn' },
  { id: 'malayalam', name: 'Malayalam', native: 'മലയാളം', lang: 'ml' },
];

export const scriptInfo = (id: ScriptId) => SCRIPTS.find((s) => s.id === id) ?? SCRIPTS[0];

export const EXPLANATION_LANGUAGES = [
  { id: 'en', name: 'English', native: 'English', ready: true },
  { id: 'hi', name: 'Hindi', native: 'हिन्दी', ready: false },
  { id: 'mr', name: 'Marathi', native: 'मराठी', ready: false },
  { id: 'gu', name: 'Gujarati', native: 'ગુજરાતી', ready: false },
  { id: 'bn', name: 'Bengali', native: 'বাংলা', ready: false },
  { id: 'ta', name: 'Tamil', native: 'தமிழ்', ready: false },
] as const;
/** Unfinished languages stay out of sight. */
export const READY_LANGUAGES = EXPLANATION_LANGUAGES.filter((l) => l.ready);
export const hasLanguageChoice = READY_LANGUAGES.length > 1;
