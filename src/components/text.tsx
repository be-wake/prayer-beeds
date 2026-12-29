import { useEffect, useMemo } from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { transliterate } from '../lib/transliterate';
import { textScale } from '../content/text-sizes';
import { scriptInfo, type ScriptId } from '../content/scripts';
import { showsRoman } from '../state/app-data';
import { useApp } from '../state/app-state';
import { font, requestScriptFont, scriptFont } from '../theme/fonts';
import { useTheme } from '../theme/theme';

const kinds = {
  display: { fontFamily: font.heading, fontSize: 40, lineHeight: 46, letterSpacing: -0.8 },
  h1: { fontFamily: font.heading, fontSize: 32, lineHeight: 38, letterSpacing: -0.64 },
  h2: { fontFamily: font.heading, fontSize: 24, lineHeight: 30, letterSpacing: -0.38 },
  section: { fontFamily: font.heading, fontSize: 20, lineHeight: 26 },
  title: { fontFamily: font.heading, fontSize: 18, lineHeight: 24 },
  lead: { fontFamily: font.body, fontSize: 17, lineHeight: 26 },
  body: { fontFamily: font.body, fontSize: 15, lineHeight: 23 },
  strong: { fontFamily: font.bold, fontSize: 15, lineHeight: 22 },
  button: { fontFamily: font.bold, fontSize: 16, lineHeight: 20 },
  small: { fontFamily: font.body, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: font.bold, fontSize: 11, lineHeight: 14, letterSpacing: 0.66, textTransform: 'uppercase' },
  hindi: { fontFamily: font.hindi, fontSize: 17, lineHeight: 26 },
} satisfies Record<string, TextStyle>;

export type TProps = TextProps & { kind?: keyof typeof kinds; color?: string; center?: boolean; lang?: string };

/** Lets a screen reader pick the right voice: `lang` on web, accessibilityLanguage on iOS. */
const spoken = (lang?: string): object => (lang ? { lang, accessibilityLanguage: lang } : {});

export function T({ kind = 'body', color, center, lang = kind === 'hindi' ? 'hi' : undefined, style, ...props }: TProps) {
  const { colors } = useTheme();
  const fallback = kind === 'hindi' ? colors.actionText : kind === 'small' ? colors.muted : colors.ink;
  const heading = kind === 'display' || kind === 'h1' || kind === 'h2' || kind === 'section' || kind === 'title';
  return (
    <Text
      role={heading ? 'heading' : undefined}
      {...spoken(lang)}
      {...props}
      style={[kinds[kind], { color: color ?? fallback }, center && { textAlign: 'center' }, style]}
    />
  );
}

/** Text that is read at length, such as a meaning. It follows the reader's text size. */
export function ReadingText({ kind = 'body', style, ...props }: TProps) {
  const { data } = useApp();
  const scale = textScale(data.textSize);
  const { fontSize, lineHeight } = kinds[kind];
  return <T kind={kind} {...props} style={[{ fontSize: fontSize * scale, lineHeight: lineHeight * scale }, style]} />;
}

/** Sizes at the standard text size: 20 Indic, 19 Urdu with tall leading, 16 Roman. */
const verseSize = (script: ScriptId) =>
  script === 'roman' ? [16, 24] : script === 'urdu' ? [19, 42] : [20, 34];

/** A line of the Chalisa (given in Devanagari) set in the chosen script. `fixed` ignores the reader's text size, for lettering inside art. */
export function VerseText({ children, script, color, scale = 1, center, fixed, style }: {
  children: string; script?: ScriptId; color?: string; scale?: number; center?: boolean; fixed?: boolean; style?: TextStyle;
}) {
  const { data } = useApp();
  const { colors } = useTheme();
  const id = script ?? data.script;
  const [size, leading] = verseSize(id).map((n) => n * scale * (fixed ? 1 : textScale(data.textSize)));
  useEffect(() => requestScriptFont(id), [id]);
  const text = useMemo(() => transliterate(children, id), [children, id]);
  return (
    <Text
      {...spoken(scriptInfo(id).lang)}
      style={[
        {
          fontFamily: scriptFont[id], fontSize: size, lineHeight: leading, color: color ?? colors.ink,
          letterSpacing: 0, writingDirection: id === 'urdu' ? 'rtl' : 'ltr',
          textAlign: center ? 'center' : id === 'urdu' ? 'right' : 'left',
        },
        style,
      ]}
    >
      {text}
    </Text>
  );
}

/** The same line again in Roman, for readers who asked for that help. Shows nothing otherwise. */
export function RomanAid({ children, color, scale, center }: { children: string; color: string; scale?: number; center?: boolean }) {
  const { data } = useApp();
  return showsRoman(data) && <VerseText script="roman" color={color} scale={scale} center={center}>{children}</VerseText>;
}
