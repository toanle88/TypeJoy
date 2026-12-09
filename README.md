# TypeJoy · Bé Vui Gõ Chữ

TypeJoy is a Vietnamese typing app for children. Learners start with the home row, practice accented words, and work up to poems, stories, and dictation. Typing games and a virtual aquarium give them a reason to come back. The interface and learning materials are in Vietnamese.

[Try Bé Vui Gõ Chữ](https://be-vui-go-chu.mightyblock.chatgpt.site)

## Features

- Practice Vietnamese with feedback that accounts for tone marks and unfinished Telex or VNI input. Use your device’s Vietnamese input method.
- Resume an unfinished lesson and track speed, accuracy, and frequently missed words.
- Create learner profiles, set daily goals, and add custom lessons from the parent dashboard.
- Install the production app as a progressive web app (PWA) and practice offline after the first complete load.

## Run locally

Use Node.js 22.12 or later and pnpm (Corepack will pick up the pinned version from `package.json`):

```sh
git clone https://github.com/toanle88/TypeJoy.git
cd TypeJoy
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite. The application runs entirely in the browser and requires no API keys or database.

## Build and deploy

```sh
pnpm build
pnpm exec vite preview
```

The build type-checks the source, bundles the app, and generates the offline service worker. To deploy, publish the contents of `dist/` at the root of an HTTPS origin. The manifest, icons, and service worker use root-relative paths. A deployment under a subpath such as `/TypeJoy/` requires adjusting those paths and the build configuration.

## Offline use and saved progress

To check offline mode locally, open the production preview on localhost, wait for the service worker to activate, then switch the browser offline and reload. Open a lesson and type a few words. The development server does not register the offline worker.

The worker uses a cached page when a navigation request fails to reach the server. If the server responds with an HTTP error page, the browser displays that response. Profiles, lesson history, and aquarium progress are saved in browser storage for the current origin. Clearing site data removes saved progress and the offline copy.

## Project layout

| Path | Purpose |
| --- | --- |
| `src/content.ts` | Vietnamese lessons and reading passages |
| `src/typing.ts` | Character matching and Vietnamese composition handling |
| `src/Practice.tsx`, `src/Parent.tsx` | Practice sessions and parent dashboard |
| `src/model.ts` | Learner profiles, progress, and persistence |
| `public/` | Illustrations, app icons, and PWA manifest |
| `scripts/offline.mjs` | Generates the service worker from the production build |

## Contributing

Open an issue with the lesson, browser, and steps that reproduce a problem. For Vietnamese input bugs, include the input method, keystrokes, and expected text. For a pull request, run `pnpm build` and describe how you checked the affected flow. Include screenshots for visible interface changes.

## License

TypeJoy is released under the [MIT License](LICENSE). Third-party packages and fonts retain their respective licenses.
