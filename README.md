# Sherweb Copilot Academy

A self-paced Microsoft 365 Copilot training app for twelve business roles. Each role has two lessons at each of the three skill levels, for 72 lessons and 144 editable practice prompts. Every lesson includes a walkthrough and a short scenario check.

The optional Copilot Cowork pathway adds four advanced lessons, eight editable prompts, three verification drills and a fictional task simulation. Its lesson progress is separate from the role certificates.

Learners can use the **Practice** area for downloadable sample files, access-based recommendations, five-minute quick starts, role capstones, verification drills and scheduled reviews. Lessons include a visual guide with text and keyboard instructions. The Prompt Library supports local collections and reusable variants.

The first-task area at `#/start` offers three guided examples in academy-only, Copilot Chat, and Microsoft 365 app routes. The MSP kit includes the two-week plan, invitation templates and pilot scorecard.

This pilot build uses UK English and fictional GBP examples. It includes a `noindex, nofollow` directive. Access controls, if required for the agreed audience, belong on the pilot host.

Partner administrators can use the separate [MSP rollout kit](msp-rollout-kit/README.md) in this project. Serve the `dist/` folder to learners.

## Run locally

Use Node.js 20.19 or later in the 20.x series, or Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

## Build and verify

```sh
npm run build
npm run preview
npm test
```

Serve `dist/` from a static web host over HTTPS. Hash routes support direct lesson links and reloads without server-side routing. Local assets include the logo and typeface. Microsoft reference links and practice in Microsoft 365 use their own services and may require work accounts and licences.

On Windows, browser tests default to Microsoft Edge. Set `ACADEMY_BROWSER_CHANNEL=chrome` to use Chrome. For the bundled Chromium channel, run `npx playwright install chromium` and set `ACADEMY_BROWSER_CHANNEL=chromium`.

## Content and local data

- `src/data/curriculum.ts` brings together the role curricula. The data files contain lesson content, assessment answers and Microsoft references.
- `src/data/prompts.ts` builds the library from those lessons so both views share the same prompts.
- `src/data/features.ts` contains the Explorer cards, prerequisites, source links and mappings to lessons.
- `src/state/AcademyContext.tsx` persists progress to the current browser and origin under `sherweb_copilot_academy_v1`. Ordinary copies record usage metadata. Learners choose whether to remember a draft. Backups can include names, remembered drafts, collections and capstone notes. Unsupported records can be downloaded from My progress before an explicit replace or reset.
