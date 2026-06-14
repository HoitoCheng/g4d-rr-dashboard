# Africa Disaster Monitor Submission Pitch

## One-Line Summary

Africa Disaster Monitor is a GNSS-powered disaster risk reduction dashboard for Africa that links live disaster feeds, environmental monitoring, multi-constellation positioning quality and drone field-verification workflows.

## Problem

African emergency and environmental agencies often work with fragmented disaster feeds, limited field verification capacity and delayed coordination between monitoring teams and response teams. A flood, wildfire or drought signal may be detected from open data, but the operational steps after detection are still manual: locate the event, check positioning quality, decide whether to send a field team or drone, collect evidence and update the shared risk picture.

## Solution

The project provides a single operational console that turns disaster and environmental signals into GNSS-referenced response missions. It combines:

- NASA EONET disaster events for wildfire, flood and drought monitoring.
- Open weather and environmental indicators for precipitation, temperature, soil moisture, NDVI-style vegetation stress and water stress.
- Galileo, GPS and BeiDou satellite visibility with DOP quality and RTK readiness gates.
- A drone mission workflow covering intake, operational gates, operator approval, survey, payload decision, evidence upload and archive.
- Decision recommendations that convert raw data into next operational actions.

## GNSS Value

GNSS is not used as decorative map data. It becomes an operational gate:

- Multi-constellation status shows Galileo, GPS and BeiDou availability.
- HDOP, GDOP and visible satellite count determine whether a mission is ready.
- Drone dispatch is blocked or marked for monitoring when positioning quality is weak.
- Verified coordinates and telemetry support later audit and response review.

## Field Pilot Plan

The proposed pilot is a 30-day validation sprint in one regional emergency operation center.

- One control room uses the dashboard for daily event prioritization.
- Three drone launch points support field verification.
- Civil-protection officers validate operational priorities.
- Drone teams execute inspection or supply-drop tasks.
- Data officers review field evidence and update risk status.

Pilot outputs include event logs, GNSS quality records, response-time metrics, verified coordinates, mission notes and a scale-up recommendation.

## Impact Metrics

Target pilot metrics:

- Prioritize new high-risk events within 10 minutes after data refresh.
- Reduce manual verification time by 30-50 percent.
- Use HDOP below 2 as a mission-readiness gate.
- Produce a daily environmental stress report for water, vegetation and soil-risk monitoring.

## Hardware Integration Path

The current demo uses simulated UAV actions, but the integration path is explicit:

- Replace the action bus with MAVLink telemetry for ArduPilot or PX4 drones.
- Connect RTK-capable GNSS receivers or NTRIP correction sources.
- Add a field evidence app for photos, notes, verified coordinates and road-access status.
- Map local incident IDs, administrative boundaries, drone hubs and risk thresholds through agency connectors.

## Market and Adoption

Primary users:

- Civil protection agencies.
- Water and agriculture authorities.
- Drone service providers.
- NGOs and donor-funded resilience programs.
- Regional environmental observatories.

The cost model starts with open data, browser deployment and commodity drones, then scales through hosted support, training, local data connectors and regional deployments.

## Closing Ask

We are seeking pilot partners, drone operators and resilience programs to validate the workflow in a real African disaster-risk corridor and turn the prototype into a deployable decision-support tool.
