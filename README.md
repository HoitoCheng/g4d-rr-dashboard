# G4D-RR Dashboard — GNSS for Disaster Risk Reduction

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?logo=leaflet)](https://leafletjs.com)
[![NASA EONET](https://img.shields.io/badge/Data-NASA_EONET-02569B)](https://eonet.gsfc.nasa.gov/)
[![Galileo](https://img.shields.io/badge/GNSS-Galileo-0B5E42)](https://www.gsc-europa.eu/)
[![License](https://img.shields.io/badge/License-MIT-blue)](LICENSE)

> **Hackathon**: GNSS 4 Disaster Risk Reduction — organised by SATNAV AFRICA JPO  
> **Dual-track submission**: Challenge I (Drones for Emergency) + Challenge II (Environmental Monitoring)  
> **Prize**: SpaceSTAR 2026 Conference, Tunis (November 2026)

---

## Table of Contents

- [Overview](#overview)
- [Dual-Track Architecture](#dual-track-architecture)
- [The Challenges We Address](#the-challenges-we-address)
- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [Data Sources](#data-sources)
- [GNSS / Galileo Integration](#gnss--galileo-integration)
- [Demo Walkthrough](#demo-walkthrough)
- [Judging Criteria Alignment](#judging-criteria-alignment)
- [Market Potential & Impact](#market-potential--impact)
- [Sustainability](#sustainability)
- [Future Roadmap](#future-roadmap)
- [License](#license)

---

## Overview

G4D-RR Dashboard is an interactive geospatial platform that visualises real-time natural disaster events across Africa using **GNSS/Galileo satellite positioning data** and **environmental monitoring metrics**. It provides emergency responders, environmental agencies, and policy-makers with a live situational awareness tool to monitor floods, wildfires, and droughts — enabling faster decision-making for disaster risk reduction.

The platform addresses **both hackathon challenges** simultaneously through two linked dashboards:

- **Demo 1 — Drone Emergency Response (Challenge I):** Interactive map with real EONET disaster events, dynamic drone flight-path simulation, and live GNSS/Galileo satellite skyplot.
- **Demo 2 — Environmental Monitoring (Challenge II):** KPI dashboard with NDVI, soil moisture, water stress, and environmental health index derived from real geographic baselines.

---

## Dual-Track Architecture

```
┌──────────────┐     ┌──────────────────────────────────┐     ┌──────────────┐
│   /demo1     │     │        Shared Data Layer         │     │   /demo2     │
│  Drone Resp. │◄────┤   ┌──────────────────────────┐   ├────►│ Environ.    │
│              │     │   │  • NASA EONET API         │   │     │ Monitor     │
│  ┌─────────┐ │     │   │  • GNSS/Galileo Service   │   │     │              │
│  │Map      │ │     │   │  • Open-Meteo Weather     │   │     │ ┌──────────┐ │
│  │+ Drones │ │     │   │  • Eco-region Baselines   │   │     │ │Charts    │ │
│  ├─────────┤ │     │   │  • Zustand Store          │   │     │ │+ KPIs    │ │
│  │GNSS     │ │     │   └──────────────────────────┘   │     │ └──────────┘ │
│  │Skyplot  │ │     └──────────────────────────────────┘     │              │
│  ├─────────┤ │                                              │ ┌──────────┐ │
│  │Drone    │ │                                              │ │Disaster  │ │
│  │Console  │ │                                              │ │Events    │ │
│  └─────────┘ │                                              │ │List      │ │
└──────────────┘                                              └──────────────┘
```

Both dashboards share the same data sources, Zustand stores, and service layer.

---

## The Challenges We Address

### Challenge I: Drones for Emergency Applications

Drones are transforming emergency response across Africa. Our dashboard pinpoints active disaster zones with **real GNSS coordinates**, enabling:

- **Drone route planning** from 4 African hubs (Nairobi, Accra, Johannesburg, Addis Ababa) to actual disaster locations
- **Galileo satellite visibility** calculated live for any position on the continent
- **Search & Rescue coordination** with infrared detection simulation and Galileo SAR relay
- **Emergency supply drops** with sub-3m accuracy using multi-constellation GNSS

*"The demand for nimble and fuel efficient cargo delivery options will continue to drive adaptation and innovation."* — Hackathon brief

### Challenge II: Environmental Monitoring

Africa loses **46% of its land area** to degradation, affecting 485 million people at an annual cost of **US$9.3 billion**. Our platform:

- Tracks **drought progression** using eco-region baseline NDVI and soil moisture
- Monitors **land degradation** across 8 African eco-regions (Sahara, Sahel, Congo Basin, etc.)
- Provides **composite Environmental Health Index** combining NDVI, soil moisture, water stress, and risk level
- Displays **real-time disaster statistics** from NASA EONET

*"Africa's surface air temperature has been increasing, causing intense heat waves and climate change."* — Hackathon brief

---

## Key Features

| Feature | Description |
|---|---|
| **Live NASA EONET Data** | Real-time disaster events pulled directly from NASA's Earth Observatory Natural Event Tracker |
| **GNSS/Galileo Skyplot** | Live satellite visibility visualisation with elevation/azimuth polar plot, GDOP/PDOP/HDOP metrics |
| **Dynamic Drone Simulation** | UAV flight paths from actual African hubs to real disaster events with GNSS telemetry |
| **Drone Console** | Take-off, rescue, supply drop, and data upload commands with live GNSS status logging |
| **Environmental KPIs** | NDVI, soil moisture, water stress, land degradation — derived from geographic baselines |
| **3 Risk Levels** | High (red), Medium (yellow), Low (green) — with concentric warning radius circles |
| **Search & Filter** | Filter by disaster type (Flood / Wildfire / Drought) or search by location name |
| **Fly-to Navigation** | Click any event in the sidebar to smoothly animate the map to that location |
| **Interactive Popups** | Event details including GNSS coordinates, date, source, status & environmental metrics |
| **Cross-Dashboard Navigation** | Switch between Drone Response and Environmental Monitoring views |
| **Map Legend** | Clear visual guide to risk levels and disaster types |

---

## How It Works

```
┌──────────────────┐    ┌───────────────────┐    ┌──────────────────┐
│   Data Sources    │───▶│   React App       │───▶│   Visualisation  │
│                   │    │                   │    │                  │
│ • NASA EONET API  │    │ • Data fetching   │    │ • Leaflet Map    │
│ • Open-Meteo API  │    │ • GNSS computation │    │ • ECharts panels │
│ • Celestrak TLE   │    │ • Filtering/Search│    │ • GNSS Skyplot   │
│ • Eco-region DB   │    │ • Drone simulation│    │ • Drone animation │
│ • Mock (fallback) │    │ • Theme engine    │    │ • KPI cards      │
└──────────────────┘    └───────────────────┘    └──────────────────┘
```

1. **Data Ingestion** — Live events fetched from NASA EONET API, GNSS status computed from simulated Galileo constellation (or Celestrak TLE fallback)
2. **Categorisation** — Raw events mapped to disaster taxonomy (Flood, Wildfire, Drought) with risk levels inferred from active/closed status
3. **Environmental Analysis** — Soil moisture from Open-Meteo API, NDVI and water stress from eco-region baselines
4. **Visualisation** — Events rendered as interactive markers with risk-radius circles on CartoDB basemap; GNSS panel shows satellite polar plot
5. **Drone Simulation** — Dynamic path planning from nearest hub to selected disaster event with telemetry streaming
6. **Interaction** — Users can search, filter, navigate, and toggle between drone and environment dashboards

---

## Technology Stack

- **Frontend**: React 19, Vite 8, React-Leaflet, React Router v7
- **Map Engine**: Leaflet 1.9 with CartoDB tiles (dark/light)
- **Charts**: ECharts 6 (bar, pie, line, radar, polar)
- **State Management**: Zustand 5 with subscribeWithSelector
- **Styling**: styled-components 6 (CSS-in-JS)
- **GNSS/Galileo**: Custom satellite visibility engine (30 satellites, 3 orbital planes, 56° inclination, 23222 km MEO)
- **Real-time Data**: NASA EONET API v3 + Open-Meteo API
- **Mock Data**: 20 curated events across 13 African countries

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Data Sources

### Primary: NASA EONET API
- **Free, no registration required**
- Covers: floods, wildfires, droughts, severe storms, volcanoes, landslides
- Real-time event stream updated by NASA's Earth Science Division
- API: `https://eonet.gsfc.nasa.gov/api/v3/events`

### GNSS / Galileo: Celestrak TLE (with fallback)
- Celestrak Galileo TLE feed: `https://celestrak.org/NORAD/elements/gp.php?GROUP=galileo&FORMAT=tle`
- Built-in simulation: 30 Galileo satellites across 3 orbital planes at 23222 km altitude
- Satellite visibility calculated using great-circle distance and elevation masking (>10° = visible)
- DOP computation: GDOP, PDOP, HDOP based on visible satellite count and geometry
- Fix quality: RTK → Differential → 3D → 2D → No Fix

### Environmental: Open-Meteo API
- Soil moisture (0-10cm and 10-40cm): `https://api.open-meteo.com/v1/forecast`
- Temperature, humidity, precipitation, wind for 20 African cities
- **Free, no API key required**

### Eco-Region Baselines
When APIs are unavailable, environmental metrics are derived from 8 geographic baselines:
| Region | NDVI | Soil Moisture | Water Stress |
|--------|------|--------------|--------------|
| Sahara Desert | 0.08 | 10% | 92% |
| Sahel | 0.20 | 18% | 78% |
| Horn of Africa | 0.15 | 14% | 85% |
| West Africa | 0.42 | 55% | 45% |
| Congo Basin | 0.62 | 70% | 30% |
| East Africa | 0.35 | 40% | 55% |
| Southern Africa | 0.28 | 30% | 65% |
| Southern Tip | 0.22 | 25% | 72% |

### Sample Data (Mock)
- 20 curated events across 13 African countries
- Used as fallback when live API is unavailable
- Located in `src/disasterData.ts`

---

## GNSS / Galileo Integration

The platform demonstrates how GNSS signals directly enable disaster response:

### Galileo Constellation Simulation
- **30 satellites** in 3 orbital planes (120° separation)
- **56° inclination**, 23222 km Medium Earth Orbit
- Realistic orbital progression (0.0042°/s)
- TLE parsing from Celestrak when available

### Skyplot Visualisation
- Polar plot with concentric elevation rings (10°, 30°, 50°, 70°, 90°)
- Satellite dots colour-coded: green (visible, >10° elevation) vs grey (below horizon)
- Cardinal direction labels (N/E/S/W)
- Auto-refresh every 15 seconds

### DOP Metrics
- **GDOP** (Geometric DOP): Overall positioning quality
- **PDOP** (Position DOP): 3D position quality  
- **HDOP** (Horizontal DOP): Horizontal precision
- Colour-coded: green (<2 excellent), yellow (2-5 moderate), red (>5 poor)

### Fix Quality
| Fix Type | Requirement | Use Case |
|----------|-------------|----------|
| RTK | ≥4 vis, GDOP <2 | Precision agriculture, surveying |
| Differential | ≥4 vis, GDOP 2-5 | Drone navigation |
| 3D | ≥4 vis, GDOP 5+ | Basic positioning |
| 2D | 3 vis | Approximate location |
| No Fix | <3 vis | Insufficient satellites |

### Drone GNSS Application
The drone simulation shows how GNSS enables autonomous UAV operations:
- **Take-off & Route**: Multi-constellation GNSS positions the drone from hub to disaster
- **SAR Relay**: Galileo Search & Rescue (SAR) payload coordinates confirmed
- **Supply Drop**: Sub-3m accuracy using RTK corrections
- **Data Upload**: Geotagged disaster data transmitted to ground station

---

## Demo Walkthrough

### Start (Index Page)
1. Open `http://localhost:5173` — the index page shows a carousel with demo previews
2. Click "Demo 1" card or navigate to `/demo1`

### Demo 1: Challenge I — Drone Emergency Response
1. **Map loads** with live NASA EONET disaster markers (fires, floods, droughts)
2. **GNSS status bar** at the top shows Galileo satellite count, fix type, and GDOP
3. **Drone Console** (bottom-left) has 4 action buttons:
   - "自主起飞 & 航线巡检" — dispatches a drone from the nearest hub to the highest-risk disaster
   - "红外搜救作业" — simulates infrared person detection at the disaster site
   - "应急物资定点空投" — drops a supply package within 3m accuracy radius
   - "数据上传G4D仪表盘" — syncs disaster data to the dashboard
4. Each action triggers an **animated map response** with:
   - SVG drone marker moving along a dynamic path
   - Risk/drop zone circles
   - GNSS telemetry (lat/lng/alt/speed/HDOP) updating in real-time
   - Popup windows with Galileo satellite info
5. **Mission Log** panel records every action with GNSS status prefix
6. Click "🌍 切换环境监测" to switch to Demo 2

### Demo 2: Challenge II — Environmental Monitoring
1. **6-chart dashboard** displays Africa-wide environmental statistics:
   - Disaster type distribution (pie + bar)
   - NDVI & soil moisture trends (auto-scrolling line chart)
   - Risk & type breakdown (bar chart with auto-tooltip)
   - Environmental KPI cards (env index, NDVI%, soil moisture, water stress)
   - Regional impact radar (top 5 countries)
   - Live event scrollable list
2. All charts powered by **live EONET data** with eco-region environmental baselines
3. Click "🚁 Drone Response" to switch back to Demo 1

---

## Judging Criteria Alignment

### Originality
The dashboard combines **real GNSS/Galileo satellite simulation** with **live NASA EONET disaster data** in a single platform addressing both hackathon challenges. The Galileo skyplot visualisation, eco-region baseline system, and dynamic drone path planning are unique contributions not found in standard disaster monitoring tools.

### Significance
With over **485 million Africans affected by land degradation**, frequent climate disasters, and limited GNSS infrastructure awareness, this tool demonstrates how European GNSS (Galileo/EGNOS) can directly support disaster risk reduction across the continent.

### Applicability & Transferability
The platform is built on open standards (React + Leaflet) and open data (NASA EONET, Open-Meteo, Celestrak). It can be:
- Deployed by **National Disaster Management Organisations** (NDMOs) across Africa
- Adapted for **real UAV operations** by connecting to actual drone telemetry feeds
- Extended to **agricultural monitoring** with real soil moisture sensor integration
- Used as a **Galileo awareness tool** for capacity building in African GNSS downstream services

### Market Potential & Business Model

#### Target Users

| User Segment | Use Case | Willingness to Pay |
|--------------|----------|-------------------|
| **National Disaster Management Agencies** | Real-time disaster monitoring, emergency response coordination | ✅ High (government procurement) |
| **UN Agencies** (OCHA, WFP, IOM) | Field operation planning, resource allocation | ✅ Medium (project funding) |
| **Agricultural Insurance Companies** | Risk assessment, premium pricing, claims validation | ✅ High (B2B SaaS) |
| **Drone Logistics Startups** | Route planning, GNSS-enabled autonomous flight | ✅ Medium (per-flight API fees) |
| **Telecom Operators** | SMS disaster alerts bundled with service | ✅ Low (white-label integration) |
| **Universities & Research Institutes** | Climate research, GNSS education, student projects | ⚠️ Low (open-source preferred) |
| **NGOs** (Red Cross, local CBOs) | Field assessment, community early warning | ⚠️ Low (grant-funded) |

#### Business Model

**Phase 1: Open-Source Foundation (Current — 2026)**
- 100% free and open-source (MIT License)
- Community-driven development on GitHub
- No usage restrictions for humanitarian/educational purposes
- Goal: Build user base + showcase Galileo/GNSS value in Africa

**Phase 2: Freemium SaaS (2027)**

| Tier | Features | Price |
|------|----------|-------|
| **Community** | Basic disaster map, 7-day history, 500 API calls/month | Free |
| **Professional** | 30-day history, custom alerts, 10K API calls/month, PDF reports | $99/month |
| **Enterprise** | Unlimited history, white-label, dedicated support, MAVLink integration | $999/month |

**Revenue Streams:**
1. SaaS Subscriptions — Insurance companies, government agencies
2. API Usage Fees — Drone operators ($0.01 per route calculation)
3. Custom Integrations — Connect to client's existing GIS/CAD systems
4. Training & Consulting — GNSS capacity-building workshops

**Phase 3: African Government Contracts (2028+)**
- Partner with African Union / Regional Economic Communities
- Multi-country deployment packages (10 countries × $50K annual license = $500K ARR)
- Local server installations (air-gapped for national security)

#### Go-to-Market Strategy

1. **Win SATNAV Africa Hackathon** → Credibility + media coverage
2. **Open-source release** → GitHub stars + tech community adoption
3. **Pilot with 1 African NDMO** → Case study + testimonial
4. **Present at SPACE STAR 2026** → Industry connections
5. **Apply for ESA/EU GNSS grants** → R&D funding for Phase 2
6. **Launch SaaS beta** → Convert pilot users to paying customers

### Impact Metrics

**Short-term (2026-2027):**
- 5,000+ GitHub stars
- 20+ African organizations using the platform
- 50+ disaster events monitored per month
- 10+ academic papers citing the tool

**Long-term (2028-2030):**
- 15% reduction in disaster response time (measured via pilot programs)
- 500K+ Africans reached via SMS alerts (via telecom partnerships)
- 20+ drone operators using GNSS route planning API
- $1M+ in SaaS revenue supporting full-time dev team

---

## Sustainability

- **Open source**: The full codebase is available for community contribution
- **Minimal operational costs**: Runs entirely in the browser; no server infrastructure required
- **Free data sources**: NASA EONET, Open-Meteo, and OpenStreetMap tiles are freely accessible
- **Offline fallback**: Built-in eco-region baselines and simulated GNSS ensure the demo works without internet
- **Modular architecture**: Easy to add new data sources, visualisation layers, or export capabilities

---

## Future Roadmap

- [x] Galileo GNSS satellite visibility simulation (skyplot + DOP)
- [x] Dynamic drone path planning from African hubs
- [x] Eco-region environmental baselines (8 African regions)
- [x] Open-Meteo soil moisture integration
- [x] Cross-dashboard navigation (Challenge I ↔ II)
- [ ] **Real Celestrak TLE propagation** using satellite.js library
- [ ] **ArcGIS Living Atlas** integration for additional environmental layers
- [ ] **Historical time-slider** to compare disaster patterns over months/years
- [ ] **Export reports** as PDF with disaster statistics and maps
- [ ] **Real drone telemetry feed** connection via MAVLink
- [ ] **Mobile-responsive layout** for field deployment
- [ ] **Multi-language support** (English, French, Arabic, Portuguese — African Union languages)

---

## License

MIT © G4D-RR Dashboard Contributors

---

*Built for the GNSS 4 Disaster Risk Reduction Hackathon — leveraging European GNSS (Galileo/EGNOS) and Earth Observation for a safer Africa.*

*June 2026 — Live for SATNAV AFRICA JPO evaluation*
