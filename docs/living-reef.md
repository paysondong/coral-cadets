# Living reef preview

The web version at the site root loads the game board first. Host the contents of the production build at the root of a static site. Text compression and caching of versioned static files are useful. The self-contained HTML file produced by `npm run standalone` is for offline play. It embeds every asset, so the network measurements below apply to the normal web build only.

## Progress

The original `unlock_count`, `reefDive1`, star and theme keys remain in use. Each level contributes one permanent stage. The current stage also keeps its accumulated energy and its best combined target count in `coralHabitat1`. Each wave contributes its entire Bloom charge, including overflow. The first 40% of growth comes from energy with diminishing returns. The other 60% comes from collecting both targets. Only a win completes the stage. Viewing the history never changes either save.

## Local measurements

Three fresh Chromium contexts per build, 390 × 844 CSS pixels, local HTTP without gzip, 4 Mbps download and 80 ms simulated latency. The ready time measures the first two animation frames after tile controls are mounted and the tile texture has loaded. Full scene resources include all response bodies requested on the first board before interaction. The move test uses the same fixed random seed and the first hint with normal animations.

| Metric | Previous preview | Living reef |
| --- | ---: | ---: |
| Median ready time | 2.805 s | 0.839 s |
| First board, bytes | 1,223,114 | 446,028 |
| Median swap through the last cascade | 1.588 s | 0.961 s |

Results depend on the device, server and network. Opening the offline file has a different loading profile.

## Checks

Run `npm test -- --watchAll=false --runInBand src/game/reef`, `npx tsc --noEmit` and `npm run standalone`. Test a failed swap, a retry, a reload after a successful swap, and all nine arrivals. Check Before, Now, the timeline, hidden controls and returning to the same board. Test both portrait and landscape views.
