import type { ImageSourcePropType } from 'react-native';
import { LINES, VERSES } from './chalisa';

/**
 * Where the commissioned paintings plug in. Add a file to assets/art and list it here;
 * screens show a quiet placeholder for anything missing, and the picture quiz
 * opens once enough verse lines have art.
 *
 * Verse art: square, WebP, 1200 px, keyed `<verse id>-<line number>`, for example
 *   'c9-1': require('../../assets/art/c9-1.webp'),
 */
export const verseArt: Record<string, ImageSourcePropType> = {};

export type SceneId =
  | 'splash' | 'intro1' | 'intro2' | 'intro3' | 'intro4' | 'home' | 'shrine';
export const sceneArt: Partial<Record<SceneId, ImageSourcePropType>> = {};

/** Glossary portraits, keyed by character id. */
export const portraitArt: Record<string, ImageSourcePropType> = {};

export const artForLine = (index: number): ImageSourcePropType | undefined => {
  const { verseIndex, lineIndex } = LINES[index];
  return verseArt[`${VERSES[verseIndex].id}-${lineIndex + 1}`];
};
export const paintedLines = () => LINES.map((_, i) => i).filter((i) => artForLine(i));
