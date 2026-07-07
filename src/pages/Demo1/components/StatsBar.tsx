import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import styled, { keyframes } from "styled-components";
import { useDisasterStore } from "../stores/disaster";
import type { DisasterEvent } from "@/services/eonetService";

// ── Population affected mapping (millions per event, by risk level) ──
// Severity/risk level is the key driver: same disaster type affects
// vastly different populations depending on intensity and location.
const POP_PER_SEVERITY: Record<string, number> = {
  High: 0.5,
  Medium: 0.2,
  Low: 0.05,
};

function estimateAffectedPopulation(events: DisasterEvent[]): number {
  return events.reduce((sum, e) => sum + (POP_PER_SEVERITY[e.riskLevel] || 0), 0);
}

// ── Number counting hook (integer targets) ──
function useCountUp(target: number, duration = 1400) {
  const [value, setValue] = useState(() => target > 0 ? Math.max(1, Math.round(target * 0.3)) : 0);
  const rafRef = useRef(0);
  const startRef = useRef(0);
  const prevTargetRef = useRef(0);

  useEffect(() => {
    if (target === prevTargetRef.current) return;
    prevTargetRef.current = target;
    const startValue = value;
    const start = performance.now();
    startRef.current = start;

    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(startValue + (target - startValue) * eased));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration]);

  return value;
}

// ── Floating-point counting hook (for population: preserves 2 decimals) ──
function useCountUpFloat(target: number, duration = 1400) {
  const [value, setValue] = useState(() => {
    if (target <= 0) return 0;
    const start = Math.round(target * 0.3 * 100) / 100;
    return start > 0 ? start : target;
  });
  const rafRef = useRef(0);
  const prevTargetRef = useRef(0);

  useEffect(() => {
    if (target === prevTargetRef.current) return;
    prevTargetRef.current = target;
    const startValue = value;
    const start = performance.now();

    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const raw = startValue + (target - startValue) * eased;
      setValue(Math.round(raw * 100) / 100);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration]);

  return value;
}

const barFadeIn = keyframes`
  from { opacity: 0; transform: translateY(-50%) translateX(6px); }
  to { opacity: 1; transform: translateY(-50%) translateX(0); }
`;

const numberPulse = keyframes`
  0%, 100% { text-shadow: 0 0 6px rgba(255, 145, 0, 0.5); }
  50% { text-shadow: 0 0 14px rgba(255, 145, 0, 0.85); }
`;

const Container = styled.div`
  position: absolute;
  right: 220px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  z-index: 10;
  pointer-events: none;
  animation: ${barFadeIn} 0.6s ease-out;

  @media (max-width: 1100px) {
    display: none;
  }
`;

const Content = styled.span<{ $vertical?: boolean }>`
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.5px;
  color: #5a4a42;
  display: flex;
  gap: ${(p) => p.$vertical ? "0" : "6px"};
  white-space: ${(p) => p.$vertical ? "normal" : "nowrap"};
  flex-direction: ${(p) => p.$vertical ? "column" : "row"};
  align-items: ${(p) => p.$vertical ? "stretch" : "center"};
  margin-top: ${(p) => p.$vertical ? "-14px" : "0"};
`;

const Number = styled.span`
  display: inline-block;
  min-width: 2ch;
  text-align: center;
  font-size: 22px;
  font-weight: 800;
  color: #ff9100;
  animation: ${numberPulse} 3s ease-in-out infinite;
`;

const Divider = styled.span`
  color: rgba(234, 88, 12, 0.35);
  margin: 0 6px;
  font-weight: 300;
`;

// ── Smart population formatting (M vs K) ──
function formatPopulation(value: number): string {
  if (value === 0) return "0";
  if (value >= 1) {
    const s = value % 1 === 0 ? value.toFixed(0) : value.toFixed(1);
    return `${s}M`;
  }
  const k = Math.round(value * 1000);
  return `${k}K`;
}

// ── Component ──

export default function StatsBar() {
  const { t, i18n } = useTranslation();
  const events = useDisasterStore((s) => s.events);
  const isFr = i18n.language === "fr";

  const activeCount = events.length;
  const populationTotal = estimateAffectedPopulation(events);

  const animatedCount = useCountUp(activeCount);
  const animatedPop = useCountUpFloat(Math.round(populationTotal * 100) / 100, 1400);

  if (activeCount === 0) return null;

  return (
    <Container>
      <Content $vertical={isFr}>
        <span style={{ display: "flex", alignItems: "center", gap: 4, justifyContent: "flex-end" }}>
          <span style={{ minWidth: "3ch", textAlign: "right", display: "inline-block" }}>
            <Number>{animatedCount}</Number>
          </span>
          <span>{t("statsBar.active")}</span>
        </span>
        {!isFr && <Divider>|</Divider>}
        <span style={{ display: "flex", alignItems: "center", gap: 4, justifyContent: "flex-end" }}>
          <span style={{ minWidth: "3ch", textAlign: "right", display: "inline-block" }}>
            <Number>{formatPopulation(animatedPop)}</Number>
          </span>
          <span>{t("statsBar.population")}</span>
        </span>
      </Content>
    </Container>
  );
}
