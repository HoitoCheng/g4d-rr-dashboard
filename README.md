# G4D-RR Dashboard — GNSS for Disaster Risk Reduction

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?logo=leaflet)](https://leafletjs.com)
[![NASA EONET](https://img.shields.io/badge/Data-NASA_EONET-02569B)](https://eonet.gsfc.nasa.gov/)
[![License](https://img.shields.io/badge/License-MIT-blue)](LICENSE)

> **Hackathon**: GNSS 4 Disaster Risk Reduction — organised by SATNAV AFRICA JPO  
> **Submission for**: Challenge II — Environmental Monitoring  
> **Prize**: SpaceSTAR 2026 Conference, Tunis (November 2026)

---

## Table of Contents

- [Overview](#overview)
- [The Challenges We Address](#the-challenges-we-address)
- [Key Features](#key-features)
- [How It Works](#how-it-works)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [Data Sources](#data-sources)
- [Judging Criteria Alignment](#judging-criteria-alignment)
- [Market Potential & Impact](#market-potential--impact)
- [Sustainability](#sustainability)
- [Future Roadmap](#future-roadmap)
- [License](#license)

---

## Overview

G4D-RR Dashboard is an interactive geospatial platform that visualises real-time natural disaster events across Africa using GNSS/Galileo satellite positioning data. It provides emergency responders, environmental agencies, and policy-makers with a live situational awareness tool to monitor floods, wildfires, and droughts — enabling faster decision-making for disaster risk reduction.

The dashboard supports **two key missions**:

1. **Drones for Emergency Applications** — identify disaster zones where UAVs can be deployed for early warning, search & rescue, and logistics.
2. **Environmental Monitoring** — track land degradation, water stress, and climate-related hazards using satellite-derived observations.

---

## The Challenges We Address

### Challenge I: Drones for Emergency Applications

Drones are transforming emergency response across Africa. Our dashboard pinpoints active disaster zones with GNSS coordinates, enabling:

- **Drone route planning** to deliver medical supplies to flood-isolated communities
- **Real-time wildfire perimeter tracking** for UAV-based aerial surveillance
- **Search & Rescue coordination** by visualising incident locations on a shared map

*"The demand for nimble and fuel efficient cargo delivery options will continue to drive adaptation and innovation."* — Hackathon brief

### Challenge II: Environmental Monitoring

Africa loses **46% of its land area** to degradation, affecting 485 million people at an annual cost of **US$9.3 billion**. Our platform:

- Tracks **drought progression** using temporal satellite data
- Monitors **wetland and water body changes** via GNSS-derived positioning
- Provides **early warning** for temperature extremes and severe storms

*"Africa's surface air temperature has been increasing, causing intense heat waves and climate change."* — Hackathon brief

---

## Key Features

| Feature | Description |
|---|---|
| **Live NASA EONET Data** | Real-time disaster events pulled directly from NASA's Earth Observatory Natural Event Tracker |
| **🌱 Environmental Panel** | Composite Environmental Health Index, NDVI, soil moisture, water stress & land degradation — useful for demos and offline use |
| **Live NASA EONET by Default** | Real disaster data on launch — no manual switch needed — with concentric warning radius circles |
| **3 Risk Levels** | High (red), Medium (yellow), Low (green) — with concentric warning radius circles or search by location name |
| **Search & Filter** | Filter by disaster type (Flood / Wildfire / Drought) or search by location name the map to that location |
| **Fly-to Navigation** | Click any event in the sidebar to smoothly animate the map to that location and status |
| **Interactive Popups** | Event details including GNSS coordinates, date, source, status & environmental metrics |
| **Map Legend** | Clear visual guide to risk levels and disaster types |

---

## How It Works

```
┌──────────────────┐    ┌───────────────────┐    ┌──────────────────┐
│   Data Sources    │───▶│   React App       │───▶│   Leaflet Map    │
│                   │    │                   │    │                  │
│ • NASA EONET API  │    │ • Data fetching   │    │ • Tile layer     │
│ • Mock JSON (fallback)│ │ • Filtering/Search│    │ • Marker layer   │
│ • (Future: ArcGIS) │    │ • Theme engine    │    │ • Circle overlays│
└──────────────────┘    └───────────────────┘    └──────────────────┘
```

1. **Data Ingestion** — Live events are fetched from NASA EONET API (free, no API key required), filtered to the Africa region
2. **Categorisation** — Raw events are mapped to our disaster taxonomy: Flood, Wildfire, or Drought, with inferred risk levels based on active/closed status
3. **Visualisation** — Events are rendered as interactive markers with concentric risk-radius circles on a CartoDB basemap (dark or light)
4. **Interaction** — Users can search, filter, click, and fly to any event for detailed GNSS metadata

---

## Technology Stack

- **Frontend**: React 19, Vite 8, React-Leaflet
- **Map Engine**: Leaflet 1.9 with CartoDB tiles (dark/light)
- **Real-time Data**: NASA EONET API v3
- **Sample Data**: curated `mockData.json` (20 locations across Africa)
- **Styling**: CSS-in-JS with theme tokens, no external UI framework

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
- Covers: floods, wildfires, droughts, severe storms, volcanoes, landslides, and more
- Real-time event stream updated by NASA's Earth Science Division
- API: `https://eonet.gsfc.nasa.gov/api/v3/events`

### Sample Data (Mock)
- 20 curated events across 13 African countries
- Used as fallback when live API is unavailable or for demonstration
- Located in `src/mockData.json`

### Planned Integrations
- **ArcGIS Living Atlas of the World** — world traffic maps, environmental layers
- **IOM Mobility Tracking** — population displacement data for disaster response

---

## Judging Criteria Alignment

### Originality
The dashboard combines NASA's public EONET data with an intuitive geospatial interface specifically focused on Africa — a region often underserved by existing DRR tools. The mock/live data toggle and risk-inference algorithm are unique contributions.

### Significance
With over **485 million Africans affected by land degradation** and frequent climate disasters, this tool addresses a critical gap in accessible, real-time disaster situational awareness for the continent.

### Applicability & Transferability
The platform is built on open standards (React + Leaflet) and open data (NASA EONET). It can be:
- Deployed by **National Disaster Management Organisations** (NDMOs) across Africa
- Adapted for **drone operation centres** by adding UAV flight-path overlays
- Extended to **agricultural monitoring** by integrating soil moisture and vegetation indices

### Market Potential
Target users include:
- **Government agencies**: National disaster management authorities, meteorological departments
- **Humanitarian organisations**: UN OCHA, IOM, Red Cross
- **Private sector**: Insurance companies (risk assessment), drone logistics startups
- **Research institutions**: Universities studying climate adaptation in Africa

### Impact
By democratising access to satellite-derived disaster intelligence, this dashboard aims to:
- Reduce emergency response time through real-time visualisation
- Enable data-driven resource allocation during disasters
- Foster adoption of GNSS/Galileo downstream services across African markets

---

## Sustainability

- **Open source**: The full codebase is available for community contribution
- **Minimal operational costs**: Runs entirely in the browser; no server infrastructure required
- **Free data sources**: NASA EONET and OpenStreetMap tiles are freely accessible
- **Modular architecture**: Easy to add new data sources, visualisation layers, or export capabilities

---

## Future Roadmap

- [ ] Add **ArcGIS Living Atlas** integration for additional environmental layers
- [ ] Implement **historical time-slider** to compare disaster patterns over months/years
- [ ] Add **drone flight-path planning overlay** (Challenge I deep-dive)
- [ ] Export reports as PDF with disaster statistics and maps
- [ ] Mobile-responsive layout for field deployment
- [ ] Multi-language support (English, French, Arabic, Portuguese — African Union languages)

---

## License

MIT © G4D-RR Dashboard Contributors

---

*Built with ❤️ for the GNSS 4 Disaster Risk Reduction Hackathon — leveraging European GNSS (Galileo/EGNOS) and Earth Observation for a safer Africa.*
