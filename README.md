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
| `npm test` | Saved data, streaks, milestones, trial, reminders, quizzes, transliteration |
| `npm run sounds` | Regenerates the tanpura loops and the bell in `assets/sounds` |

## Where things are

- `src/app`: one file per screen (expo-router). Screens arrange pieces; rules live in `src/lib` and `src/state`.
- `src/components/ui`: buttons, cards, rows, chips, choices, sheets. They know the theme and nothing else about the app, so they can be used anywhere.
- `src/components`: larger pieces, with those of one screen in their own folder (`home`, `quiz`)
- `src/theme`: colours, spacing and motion from the Ek Yatra design system (`tokens.ts`), fonts, and `useTheme()`
- `src/content`: the verses, meanings, scripts, glossary, avatars, tanpura scales and art list
- `src/lib`: logic without any interface
- `src/state/app-data.ts`: what the app remembers, and the rules for changing it
- `src/state`: `useApp()`, which loads and saves that data, and hooks for the tanpura, Follow along and the reader

### Adding to it

- **A milestone**: a row in `src/lib/milestones.ts`. Home and the completion screen follow.
- **A feedback topic**: a word in `src/lib/feedback.ts`.
- **Something new to remember**: a field in `AppData` with its default in `INITIAL`. Readers who already have the app get the default.
- **Something that waits on an account, a store or an address**: a setting in `src/config.ts`, and the screen hides it until it is filled in.

## Tests

A test sits next to the file it covers, as `name.test.ts`. Tests of whole screens are in `src/test/screens`, because every file in `src/app` becomes a screen. They open the real app with `openApp('/home', { name: 'Asha' })`, press what a reader would press, and check what was saved with `savedData()`. `src/test/setup.ts` stands in for the phone: storage, notifications, sound and haptics.

The Devanagari text in `src/content/chalisa.ts` is the only source. Every other script is produced from it by `src/lib/transliterate.ts`.

## Publishing to the web

`npx expo export -p web` writes the site to `dist`. The host must answer every address with `index.html`, or refreshing an inner page gives a 404. The privacy policy is at `/privacy`.

## Publishing to Google Play

`eas.json` holds the build settings. The app ID, `com.bewake.chalisa` in `app.json`, cannot change after publishing.

| Command | What it does |
| --- | --- |
| `npx eas-cli@latest build -p android --profile preview` | An APK to install on a phone |
| `npx eas-cli@latest build -p android --profile production` | The bundle for Google Play. The build number goes up by itself |
| `npx eas-cli@latest submit -p android` | Uploads the bundle to the internal testing track, as a draft |

The app declares Android's exact alarm permission so that reminders can come on time. Android 14 and later leave it off until the reader allows it, and Home and Reminders offer that. The permission is part of the build, so it needs a new one, not only an update of the code.

Google Play's privacy policy address is <https://be-wake.github.io/prayer-beeds/privacy/>, which GitHub Pages serves from `docs`. Change it together with `src/app/privacy.tsx`.

## Still to plug in

- **Paintings**: add files under `assets/` and list them in `src/content/art.ts`. A lotus stands in until then, and the "Match the painting" game opens once ten lines have art.
- **Store link**: `src/config.ts`. "Rate us" is hidden until it is filled in.
- **Payments**: everything is free while `payments` is off in `src/config.ts`. Connect store billing and "Restore purchases" in `src/app/trial.tsx`, set the prices, then turn it on. The 7-day trial is tracked on the device.
- **Accounts**: `src/app/welcome.tsx`. Profiles are local and there is no sign-in.
- **Recited audio**: the app plays a tanpura drone only.
- **Proofreading**: transliterations are rule-based and need a native reader for each script, Urdu and Tamil most of all.
