# Final Self-Test Checklist

Date: 2026-07-07

## Automated Checks

| Check | Result |
|---|---|
| `npm run lint` | Passed |
| `npm run test:run` | Passed: 16 test files, 192 tests |
| `npm run build` | Passed |
| Local dev server | `http://127.0.0.1:5173/g4d-rr-dashboard/` returned HTTP 200 |

## Browser Walkthrough

| Flow | Result | Notes |
|---|---|---|
| Default dashboard loads | Passed | Title, charts, map, and Priority Mission card render |
| Priority Mission CTA | Passed | `Open Drone Console` switches into Drone view |
| Drone console loads | Passed | GNSS gate, route, ETA, fuel, mission stages, manual overrides visible |
| Full mission starts | Passed | `Run Full Mission` writes mission activity and does not crash |
| GNSS view loads | Passed | Skyplot renders and no ErrorBoundary appears |
| Project intro loads | Passed | Mission Decision Loop visible and intro content is scrollable |
| Language switch | Passed | French switch updates document language to `fr` |
| Mobile Drone view | Passed | No ErrorBoundary, no automatic popup, right GNSS side panel hidden |

## Known External Condition

| Item | Status |
|---|---|
| Celestrak Galileo TLE request | May return HTTP 403 in browser automation |

This is acceptable for the demo because the GNSS service has a deterministic constellation fallback. The dashboard continues to render GNSS status, skyplot, and DOP metrics without relying on the external request succeeding.

## Regression Coverage

- GNSS skyplot small-canvas regression is covered by tests.
- The test prevents hidden or narrow layouts from crashing the app with a negative canvas arc radius.
- Number animation cleanup was verified in browser automation; stale GSAP tweens no longer write to unmounted DOM nodes.

## Demo Readiness

Recommended demo path:

1. Open the default dashboard.
2. Explain the Priority Mission card.
3. Click `Open Drone Console`.
4. Click `Run Full Mission`.
5. Show GNSS skyplot and DOP metrics.
6. Open Project Intro for data confidence and mission-loop explanation.

Status: Ready for final demo rehearsal.
