import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { useDisasterStore } from "../stores/disaster";
import type { DisasterEvent } from "@/services/eonetService";

const POP_PER_SEVERITY: Record<string, number> = {
  High: 0.5,
  Medium: 0.2,
  Low: 0.05,
};

function estimateAffectedPopulation(events: DisasterEvent[]): number {
  return events.reduce((sum, e) => sum + (POP_PER_SEVERITY[e.riskLevel] || 0), 0);
}

const Container = styled.div`
  display:flex; align-items:center; gap:24px; color:#516168;
  font-size:13px; border-inline-end:1px solid #dce2e3; padding-inline-end:20px;
  span { display:grid; gap:2px; line-height:1.25; font-size:12px; }
  strong { font-size:18px; color:#212e34; font-variant-numeric:tabular-nums; }
  @media(max-width:1100px){display:none}
`;

function formatPopulation(value: number): string {
  if (value === 0) return "0";
  if (value >= 1) {
    const s = value % 1 === 0 ? value.toFixed(0) : value.toFixed(1);
    return `${s}M`;
  }
  const k = Math.round(value * 1000);
  return `${k}K`;
}

export default function StatsBar() {
  const { t } = useTranslation();
  const events = useDisasterStore(s => s.events);
  if (!events.length) return null;
  return <Container>
    <span><strong>{events.length}</strong> {t("statsBar.active")}</span>
    <span><strong>≈{formatPopulation(estimateAffectedPopulation(events))}</strong> {t("statsBar.population")}</span>
  </Container>;
}
