import { useEffect, useMemo } from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { transliterate } from '../lib/transliterate';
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

/** Reader sizes from the Type board: 17 Indic, 16 Urdu with tall leading, 15 Roman. */
const verseSize = (script: ScriptId) =>
  script === 'roman' ? [15, 22] : script === 'urdu' ? [16, 36] : [17, 30];

/** A line of the Chalisa (given in Devanagari) set in the chosen script. */
export function VerseText({ children, script, color, scale = 1, center, style }: {
  children: string; script?: ScriptId; color?: string; scale?: number; center?: boolean; style?: TextStyle;
}) {
  const { data } = useApp();
  const { colors } = useTheme();
  const id = script ?? data.script;
  const [size, leading] = verseSize(id);
  useEffect(() => requestScriptFont(id), [id]);
  const text = useMemo(() => transliterate(children, id), [children, id]);
  return (
    <Text
      {...spoken(scriptInfo(id).lang)}
      style={[
        {
          fontFamily: scriptFont[id], fontSize: size * scale, lineHeight: leading * scale, color: color ?? colors.ink,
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
