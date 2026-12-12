# mirimomekiku — Portfolio

A React and TypeScript portfolio with a royal and signal blue palette, an editorial intro, three featured projects, and a filterable project index. Light and dark themes follow the system by default and can be changed in the navigation. The Work screen leads with a proof strip (commit totals and a per-day heatmap from `src/types/activity.ts`) and four selected-work stories (`src/types/featured.ts`), a Notes screen (key 3) holds the working habits, and a Brand screen (key 4) shows three brand identities. A one-page CV is served from `public/jhon-lloyd-viernes-cv.pdf`. The site also includes an About tile grid, an art gallery, and a chat dock that answers from local rules in `src/lib/assistant.ts`.

- Brand: **mirimomekiku**. The Blue Eddy pixel mark and favicon are in `public/assets/brand/`.
- Project screenshots come from the Google Play listings (AdaptiveHub, Adaptive Library) and live captures of the public sites. AdaptiveHub Meet uses an illustration while its site is offline.
- Brand screen: data in `src/types/brands.ts` (from the guides in the `branding-portfolio` repo), marks in `src/component/brand_marks.tsx`, and a small curated set of Checkpoint marks, lockups and screens in `public/assets/brand/work/`. The full marketing folder stays in the app repo. Checkpoint is the featured project at the top of the Work screen (`src/component/checkpoint_feature.tsx`); no version numbers are shown.
- Animation respects `prefers-reduced-motion`.

## Development

```sh
npm ci
npm run dev
npm run build
npm run lint
npx playwright install chromium
npm run test:e2e
```
