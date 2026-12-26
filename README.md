# prayer-beeds

Hanuman Chalisa: a daily paath app. Read all 43 verses in 13 scripts, understand them word by word, learn them by heart, and keep a gentle daily streak.

Built with Expo (React Native) and TypeScript. One codebase for iOS, Android and web.

## Run it

```bash
npm install
npm start
```

Press `i`, `a` or `w` for iOS, Android or web, or scan the QR code. The temple bell reminder sound needs a development build; Expo Go plays the phone's default sound.

| Command | What it does |
| --- | --- |
| `npm run typecheck` | TypeScript |
| `npm test` | Saved data, streaks, trial, reminders, quizzes, transliteration |
| `npm run sounds` | Regenerates the tanpura loops and the bell in `assets/sounds` |

## Where things are

- `src/app`: one file per screen (expo-router)
- `src/components`: shared interface pieces
- `src/theme/tokens.ts`: colours, spacing and motion from the Ek Yatra design system, light and dark
- `src/content`: the verses, meanings, scripts, glossary, tanpura scales and art list
- `src/lib`: logic without any interface, covered by `npm test`
- `src/state`: saved data (kept on the device) and the tanpura player

The Devanagari text in `src/content/chalisa.ts` is the only source. Every other script is produced from it by `src/lib/transliterate.ts`.

## Publishing to the web

`npx expo export -p web` writes the site to `dist`. The host must answer every address with `index.html`, or refreshing an inner page gives a 404. The privacy policy is at `/privacy`.

## Still to plug in

- **Paintings**: add files under `assets/` and list them in `src/content/art.ts`. A lotus stands in until then, and the "Match the painting" game opens once ten lines have art.
- **Store link, feedback email**: `src/config.ts`. "Rate us" and feedback are hidden until these are filled in.
- **Payments**: everything is free while `payments` is off in `src/config.ts`. Connect store billing and "Restore purchases" in `src/app/trial.tsx`, set the prices, then turn it on. The 7-day trial is tracked on the device.
- **Accounts**: `src/app/welcome.tsx`. Profiles are local and there is no sign-in.
- **Recited audio**: the app plays a tanpura drone only.
- **App identifiers**: `com.example.hanumanchalisa` in `app.json` must change before a store build.
- **Proofreading**: transliterations are rule-based and need a native reader for each script, Urdu and Tamil most of all.
