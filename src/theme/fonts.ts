import { Eczar_600SemiBold } from '@expo-google-fonts/eczar/600SemiBold';
import { Mukta_400Regular } from '@expo-google-fonts/mukta/400Regular';
import { Mukta_600SemiBold } from '@expo-google-fonts/mukta/600SemiBold';
import { NotoNastaliqUrdu_400Regular } from '@expo-google-fonts/noto-nastaliq-urdu/400Regular';
import { NotoSerifBengali_400Regular } from '@expo-google-fonts/noto-serif-bengali/400Regular';
import { NotoSerifGujarati_400Regular } from '@expo-google-fonts/noto-serif-gujarati/400Regular';
import { NotoSerifGurmukhi_400Regular } from '@expo-google-fonts/noto-serif-gurmukhi/400Regular';
import { NotoSerifKannada_400Regular } from '@expo-google-fonts/noto-serif-kannada/400Regular';
import { NotoSerifMalayalam_400Regular } from '@expo-google-fonts/noto-serif-malayalam/400Regular';
import { NotoSerifOriya_400Regular } from '@expo-google-fonts/noto-serif-oriya/400Regular';
import { NotoSerifTamil_400Regular } from '@expo-google-fonts/noto-serif-tamil/400Regular';
import { NotoSerifTelugu_400Regular } from '@expo-google-fonts/noto-serif-telugu/400Regular';
import { TiroDevanagariHindi_400Regular } from '@expo-google-fonts/tiro-devanagari-hindi/400Regular';
import { isLoaded, loadAsync } from 'expo-font';
import { Platform } from 'react-native';
import type { ScriptId } from '../content/scripts';

/** The interface, and Devanagari. Needed before anything is shown. */
const coreFonts = {
  Eczar: Eczar_600SemiBold,
  Mukta: Mukta_400Regular,
  MuktaBold: Mukta_600SemiBold,
  Tiro: TiroDevanagariHindi_400Regular,
};
const scriptFonts: Record<string, number | string> = {
  Nastaliq: NotoNastaliqUrdu_400Regular,
  SerifBengali: NotoSerifBengali_400Regular,
  SerifGujarati: NotoSerifGujarati_400Regular,
  SerifGurmukhi: NotoSerifGurmukhi_400Regular,
  SerifKannada: NotoSerifKannada_400Regular,
  SerifMalayalam: NotoSerifMalayalam_400Regular,
  SerifOdia: NotoSerifOriya_400Regular,
  SerifTamil: NotoSerifTamil_400Regular,
  SerifTelugu: NotoSerifTelugu_400Regular,
};

/** In the phone app every font is on the device. On the web each one is a download, so a script's font waits until it is used. */
export const startupFonts = Platform.OS === 'web' ? coreFonts : { ...coreFonts, ...scriptFonts };

const requested = new Set<string>();
/** Fetches a script's font on the web. Text shows in a system font until it arrives. */
export function requestScriptFont(id: ScriptId) {
  const name = scriptFont[id];
  if (Platform.OS !== 'web' || !(name in scriptFonts) || requested.has(name) || isLoaded(name)) return;
  requested.add(name);
  loadAsync({ [name]: scriptFonts[name] }).catch(() => requested.delete(name));
}

export const font = { heading: 'Eczar', body: 'Mukta', bold: 'MuktaBold', hindi: 'Tiro' };

export const scriptFont: Record<ScriptId, string> = {
  devanagari: 'Tiro', marathi: 'Tiro', roman: 'Mukta', urdu: 'Nastaliq', gurmukhi: 'SerifGurmukhi',
  gujarati: 'SerifGujarati', odia: 'SerifOdia', bengali: 'SerifBengali', assamese: 'SerifBengali',
  tamil: 'SerifTamil', telugu: 'SerifTelugu', kannada: 'SerifKannada', malayalam: 'SerifMalayalam',
};
