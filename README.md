<p align="center">
  <a href="https://hoitocheng.github.io/g4d-rr-dashboard/">
    <img src="public/icon-512.png" width="176" height="176" alt="G4D-RR logo: a satellite orbiting Africa">
  </a>
</p>

<h1 align="center">G4D-RR Dashboard — GNSS-Guided Disaster Response</h1>

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?logo=leaflet)](https://leafletjs.com)
[![NASA EONET](https://img.shields.io/badge/Data-NASA_EONET-02569B)](https://eonet.gsfc.nasa.gov/)
[![Galileo](https://img.shields.io/badge/GNSS-Galileo-0B5E42)](https://www.gsc-europa.eu/)
[![Copyright: All rights reserved](https://img.shields.io/badge/Copyright-All%20rights%20reserved-344951)](LICENSE)

G4D-RR maps disasters across Africa and helps response teams assess whether GNSS positioning is reliable enough for a drone mission.

**[Open the dashboard](https://hoitocheng.github.io/g4d-rr-dashboard/#/demo1)** · [Explore the analysis view](#current-dashboard) · [See a simulated flight](#demo-script)

![Satellite overview of Africa with disaster risk levels and a priority drought response in Khartoum](docs/g4d-overview.jpg)

*These screenshots use the dashboard’s demo dataset. Drone missions are simulated.*

This is not only a disaster map. It is a response decision loop:

```text
Live disaster signal -> GNSS quality gate -> nearest hub -> route / ETA / fuel -> drone mission execution
```

Built for the **GNSS 4 Disaster Risk Reduction Hackathon** organised by **SATNAV Africa JPO**, with a focus on **Challenge I: Drones for Emergency Applications** and supporting environmental monitoring.

---

## Why It Matters

Disaster response teams do not only need to know where an event is. They need to decide whether they can safely dispatch an aircraft, which hub should respond, how long the mission will take, and whether the navigation signal is good enough for the operation.

G4D-RR connects these decisions in one browser dashboard:

1. NASA EONET or fallback data provides active disaster signals.
2. GNSS/Galileo quality is computed for the incident location.
3. The nearest African drone hub is selected.
4. Route distance, ETA, fuel estimate, and waypoints are generated.
5. A simulated drone mission demonstrates takeoff, search, supply drop, and data upload.
6. Weather and environmental indicators provide additional response context.

---

## Current Dashboard

The **Analysis** tab shows monthly trends, environmental indicators and land degradation alongside regional alerts on the Positron map.

![Analysis charts and regional alerts across Africa on the light Positron basemap](docs/g4d-analysis.jpg)

Main views:

| View | Purpose |
|---|---|
| Default dashboard | Live disaster overview, environmental charts, priority mission summary |
| Project intro | Scrollable explanation of objectives, data sources, mission loop, and users |
| GNSS view | Galileo/GNSS skyplot, DOP metrics, visible satellite list |
| Drone view | Mission control console with GNSS gate, route plan, telemetry, manual overrides, mission log |
| Weather view | Open-Meteo weather intelligence and forecast panels |
| Report form | Citizen disaster reporting form |

The dashboard uses a **2D Leaflet map**. Any GNSS "Full Fix" or "RTK" wording refers to positioning quality, not 3D rendering.

---

## Data Confidence

The dashboard is explicit about which layers are real, derived, or simulated.

| Layer | Status | Notes |
|---|---|---|
| NASA EONET disaster events | Real, with fallback | Live public API; curated African mock data is used when unavailable |
| Open-Meteo weather | Real, with fallback | Temperature, humidity, pressure, wind, visibility, rainfall, soil moisture |
| GNSS/Galileo status | Real/simulated hybrid | Celestrak TLE when available; deterministic constellation fallback |
| Environmental KPIs | Derived | Eco-region baselines for NDVI, soil moisture, water stress, land degradation |
| Drone mission execution | Simulated | Demonstrates operational workflow; not connected to a real UAV |
| Citizen reports | Local simulated input | Browser-side demonstration of ground reporting workflow |

This boundary is intentional: the project demonstrates how real disaster and GNSS signals can drive response decisions while keeping the drone execution layer safe and reproducible for a hackathon demo.

---

## Key Features

- **Priority Mission Summary** on the default dashboard: selected disaster, GNSS gate, nearest hub, route, ETA, and direct link to the drone console.
- **GNSS-Guided Drone Console**: full mission sequence, manual overrides, mission log, and GNSS quality gate.
- **Galileo/GNSS Skyplot**: satellite visibility, elevation/azimuth polar plot, GDOP/PDOP/HDOP, fix quality.
- **Dynamic Path Planning**: nearest hub selection across Nairobi, Accra, Johannesburg, and Addis Ababa.
- **Disaster Intelligence**: EONET events mapped to floods, wildfires, droughts, risk levels, and environmental stress.
- **Weather Intelligence**: Open-Meteo live and forecast data for African operating conditions.
- **Multi-language UI**: English, French, Arabic, Kiswahili, and Portuguese.
- **Offline-Resilient Demo**: fallback data keeps the project presentable without network access.

---

## Demo Script

![Simulated drone flight toward a wildfire near Jos, Nigeria, with telemetry and a Galileo satellite skyplot](docs/g4d-mission.jpg)

The solid teal line shows the route already flown. The orange dashed line leads to the incident near Jos, Nigeria.

Use this sequence for a short evaluation demo:

1. Open the dashboard.
2. Point to the default **Priority Mission** card.
   - Explain: "The system selects a high-priority disaster, checks GNSS quality, chooses the nearest hub, and estimates route and ETA."
3. Click **Open Drone Console**.
4. Point to:
   - GNSS Gate
   - Hub
   - Route
   - ETA
   - Fuel
5. Click **Run Full Mission**.
6. Explain the staged mission:
   - Incident intake
   - Operational gates
   - Mission plan
   - Launch and execute
   - Detect and locate
   - Deliver payload
   - Sync and report
7. Switch to the GNSS view to show satellite visibility and DOP metrics.
8. Switch to Project Intro if the evaluator wants the full data-source explanation.

Suggested opening line:

> "This dashboard turns live disaster signals into GNSS-qualified drone response decisions."

---

## How It Works

```text
NASA EONET / mock events
        |
        v
Disaster normalization + environmental baseline enrichment
        |
        v
Priority target selection
        |
        v
GNSS quality computation at incident coordinates
        |
        v
Nearest drone hub + route / ETA / fuel plan
        |
        v
Drone response console + simulated mission execution
```

Important implementation files:

| Area | Files |
|---|---|
| Main dashboard | `src/pages/dashboard` |
| Disaster store and priority target | `src/pages/dashboard/stores/disaster.ts` |
| Drone state and mission UI | `src/pages/dashboard/stores/drone.ts`, `src/pages/dashboard/panel/droneConsole.tsx` |
| Path planning | `src/services/pathPlanningService.ts` |
| GNSS service | `src/services/gnssService.ts` |
| EONET data service | `src/services/eonetService.ts` |
| Weather service | `src/services/weatherService.ts` |
| Local fallback data | `src/disasterData.ts` |

---

## Technology Stack

- React 19
- Vite 8
- TypeScript
- React Router
- Leaflet / React-Leaflet
- ECharts
- Zustand
- styled-components
- satellite.js
- i18next / react-i18next
- Vitest + Testing Library

---

## Getting Started

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:5173/g4d-rr-dashboard/
```

Useful commands:

```bash
npm run lint
npm run test:run
npm run build
npm run preview
```

The production build uses the base path `/g4d-rr-dashboard/`.

---

## Verification Status

Current validation target:

```bash
npm run lint
npm run test:run
npm run build
```

Expected result:

- ESLint passes
- Vitest passes
- Production build passes
- No Vite chunk-size warning

The test suite includes coverage for the GNSS skyplot small-canvas regression so hidden or narrow layouts do not crash the app with negative canvas radii.

---

## GNSS / Galileo Integration

The GNSS layer models how positioning quality affects drone response readiness.

### Satellite Visibility

- Multi-constellation model including Galileo, GPS, and BeiDou.
- Galileo fallback uses 30 satellites across 3 orbital planes.
- Satellite visibility is evaluated from incident coordinates.
- Skyplot uses elevation rings and azimuth positioning.

### DOP Metrics

| Metric | Meaning |
|---|---|
| GDOP | Overall geometric positioning quality |
| PDOP | 3D position dilution of precision |
| HDOP | Horizontal dilution of precision |

### Fix Quality

| Fix Type | Requirement | Operational Meaning |
|---|---|---|
| RTK | Strong geometry and enough visible satellites | Precision operation ready |
| Differential | Good usable GNSS fix | Drone navigation acceptable |
| Full Fix | Basic full-position fix | Use with caution |
| 2D | Limited visible satellites | Degraded positioning |
| No Fix | Insufficient satellites | Mission should not launch |

---

## Drone Mission Logic

The mission planning service:

- Finds the nearest response hub.
- Calculates route distance.
- Estimates flight time and fuel usage.
- Generates waypoints.
- Feeds the drone console and simulated map animation.

Drone execution is intentionally simulated. The value of this demo is the decision chain: GNSS quality and disaster context drive the operational choice.

---

## Sustainability and Transferability

G4D-RR is designed as a browser-first open data prototype:

- No backend required for the demo.
- Public data APIs reduce operating cost.
- Fallback data makes it robust in low-connectivity demo settings.
- The architecture can later connect to real UAV telemetry, real incident management systems, or national disaster management platforms.

Potential users:

- National disaster management agencies
- Drone logistics operators
- Humanitarian organisations
- Agricultural insurance teams
- Universities and GNSS training programmes

---

## Roadmap

Completed:

- Live or fallback disaster event pipeline
- Priority mission summary
- GNSS/Galileo skyplot and DOP metrics
- Drone route planning and simulated mission execution
- Weather and environmental context
- Multi-language UI
- Responsive mobile-safe drone view
- Regression test for small-canvas skyplot rendering

Next:

- Real MAVLink or drone telemetry integration
- Exportable mission report
- Historical disaster time slider
- Better mobile field layout
- More official African geospatial data layers
- Role-specific dashboards for government, drone operator, and humanitarian users

---

## Contributors

- **Project lead and developer:** [Hoito Cheng](https://github.com/HoitoCheng)
- **AI development assistants:** [OpenAI Codex](https://github.com/codex), [Anthropic Claude](https://github.com/claude), and [DeepSeek](https://github.com/deepseek-ai)

---

## Originality and Copyright | 原创与版权声明

**© 2026 Hoito Cheng · All rights reserved | 保留所有权利**

Hoito Cheng led the design and development of G4D-RR Dashboard with AI assistance. The repository is public for viewing and demonstration. Copying, modifying, redistributing or independently deploying protected original work requires prior written permission. Do not present this project as your own in competitions or academic submissions.

G4D-RR Dashboard 由 Hoito Cheng 主导设计与开发，开发过程中使用了 AI 辅助工具。本仓库公开供查看与演示。未经事先书面许可，不得复制、修改、再发布或另行部署受保护的原创内容。请勿将本项目冒充为个人原创成果参赛或提交作业、论文。

Earlier MIT grants, third-party licenses, GitHub platform rights and statutory rights remain unaffected.

此前的 MIT 授权、第三方许可、GitHub 平台允许的操作及法定权利均不受影响。

[Full terms / 完整条款](LICENSE) · [Prior MIT license / 历史 MIT 许可](docs/legacy-mit.txt) · [Request permission / 申请授权](https://github.com/HoitoCheng/g4d-rr-dashboard/issues)

Built for the GNSS 4 Disaster Risk Reduction Hackathon, using European GNSS concepts, Earth observation, open weather data, and browser-based response simulation.
