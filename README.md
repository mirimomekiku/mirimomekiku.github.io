# mirimomekiku — Portfolio

A React and TypeScript portfolio with a royal and signal blue palette, an editorial intro, three featured projects, and a filterable project index. Light and dark themes follow the system by default and can be changed in the navigation. The site also includes an About tile grid, an art gallery, and a chat dock that answers from local rules in `src/lib/assistant.ts`.

- Brand: **mirimomekiku**. The Blue Eddy pixel mark and favicon are in `public/assets/brand/`.
- Project screenshots come from the Google Play listings (AdaptiveHub, Adaptive Library) and live captures of the public sites. AdaptiveHub Meet uses an illustration while its site is offline.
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
