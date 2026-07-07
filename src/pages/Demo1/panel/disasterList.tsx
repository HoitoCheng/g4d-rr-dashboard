import { type ReactNode } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { useDisasterStore } from "../stores/disaster";
import { SkeletonList } from "../components/Skeleton";
import { PulseEmoji, SpinEmoji } from "./emojiAnimations";

const Wrapper = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  pointer-events: none;
  padding: 10px 0 10px 10px;
`;

const Inner = styled.div`
  background: rgba(255, 245, 232, 0.65);
  border: 1px solid rgba(255, 145, 0, 0.25);
  border-left: none;
  backdrop-filter: blur(8px);
  border-radius: 0 8px 8px 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  pointer-events: auto;
  overflow: hidden;
`;

const Header = styled.div`
  padding: 14px 16px 10px;
  font-size: 18px;
  font-weight: 700;
  color: #5a4a42;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-shrink: 0;

  span {
    font-size: 13px;
    color: #94a3b8;
    font-weight: normal;
  }
`;

const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const NavToggle = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border: 1px solid ${({ $active }) => $active ? "rgba(234, 88, 12, 0.35)" : "rgba(148, 163, 184, 0.35)"};
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  background: ${({ $active }) => $active ? "rgba(234, 88, 12, 0.1)" : "rgba(148, 163, 184, 0.08)"};
  color: ${({ $active }) => $active ? "#ea580c" : "#94a3b8"};
  pointer-events: auto;
  transition: all 0.2s;
  white-space: nowrap;
  line-height: 1;

  &:hover {
    background: ${({ $active }) => $active ? "rgba(234, 88, 12, 0.18)" : "rgba(148, 163, 184, 0.16)"};
  }
`;

const List = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 4px 0;
`;

const Item = styled.div<{ $active?: boolean; $risk?: string; $index?: number }>`
  padding: 12px 16px;
  cursor: pointer;
  border-left: 3px solid transparent;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  border-bottom: 1px solid rgba(0, 0, 0, 0.03);
  animation: itemFadeIn 0.4s ease-out both;
  animation-delay: ${(p) => ((p.$index ?? 0) % 15) * 30}ms;

  border-left-color: ${(p) =>
    p.$risk === "High" ? "#ef4444" : p.$risk === "Medium" ? "#eab308" : "transparent"};

  background: ${(p) => (p.$active ? "rgba(234,88,12,0.08)" : "transparent")};

  &:hover {
    background: rgba(234, 88, 12, 0.08);
    transform: translateX(4px);
  }

  @keyframes itemFadeIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;

const ItemTitle = styled.div`
  font-size: 16px;
  font-weight: 600;
  color: #3a2a1a;
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Badge = styled.span<{ $color: string }>`
  display: inline-block;
  padding: 1px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  color: #fff;
  background: ${(p) => p.$color};
`;

const ItemMeta = styled.div`
  font-size: 13px;
  color: #94a3b8;
  display: flex;
  gap: 10px;
`;

const TypeIcon: Record<string, ReactNode> = {
  Flood: <PulseEmoji>🌊</PulseEmoji>,
  Wildfire: <PulseEmoji>🔥</PulseEmoji>,
  Drought: <PulseEmoji>🏜️</PulseEmoji>,
};

const ReportTypeIcon: Record<string, ReactNode> = {
  Flood: <PulseEmoji>🌊</PulseEmoji>,
  Wildfire: <PulseEmoji>🔥</PulseEmoji>,
  Drought: <PulseEmoji>🏜️</PulseEmoji>,
  Storm: <SpinEmoji>🌀</SpinEmoji>,
  Other: <PulseEmoji>📌</PulseEmoji>,
};

const riskColor: Record<string, string> = {
  High: "#ef4444",
  Medium: "#eab308",
  Low: "#22C55E",
};

const SectionLabel = styled.div`
  font-size: 11px;
  font-weight: 600;
  color: #94a3b8;
  padding: 8px 16px 4px;
  letter-spacing: 1px;
  text-transform: uppercase;
`;

export default function DisasterList() {
  const { t } = useTranslation();
  const selected = useDisasterStore((s) => s.selectedDisasterId);
  const autoNavigate = useDisasterStore((s) => s.autoNavigate);
  const setAutoNavigate = useDisasterStore((s) => s.setAutoNavigate);
  const setSelected = (id: string | null) =>
    useDisasterStore.setState({ selectedDisasterId: id, autoNavigate: id !== null });
  const events = useDisasterStore((s) => s.events);
  const citizenReports = useDisasterStore((s) => s.citizenReports);
  const eventsLoading = useDisasterStore((s) => s.eventsLoading);

  const activeCitizenReports = citizenReports.filter((r) => r.status !== "resolved");

  if (eventsLoading) {
    return (
      <Wrapper>
        <Inner>
          <Header>
            {t("disasterList.title")}
            <span>{t("common.loadingData")}</span>
          </Header>
          <List>
            <SkeletonList rows={8} />
          </List>
        </Inner>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <Inner>
        <Header>
          {t("disasterList.title")}
          <HeaderRight>
            <NavToggle
              $active={autoNavigate}
              onClick={() => setAutoNavigate(!autoNavigate)}
              title={autoNavigate ? t("disasterList.autoNavigateOn") : t("disasterList.autoNavigateOff")}
            >
              {autoNavigate ? "🛰️ " + (t("disasterList.autoNavigateOn")) : "📍 " + (t("disasterList.autoNavigateOff"))}
            </NavToggle>
            <span>{t("disasterList.activeCount", { count: events.length + activeCitizenReports.length })}</span>
          </HeaderRight>
        </Header>
        <List>
          {/* Citizen Reports section */}
          {activeCitizenReports.length > 0 && (
            <>
              <SectionLabel><PulseEmoji>📱</PulseEmoji> {t("disasterList.citizenReports", { count: activeCitizenReports.length })}</SectionLabel>
              {activeCitizenReports.map((r, i) => (
                <Item
                  key={r.id}
                  $active={selected === r.id}
                  $index={i}
                  onClick={() => {
                    const nextId = selected === r.id ? null : r.id;
                    useDisasterStore.setState({
                      selectedDisasterId: nextId,
                      autoNavigate: nextId !== null,
                    });
                  }}
                  style={{ borderLeftColor: "#0891B2" }}
                >
                  <ItemTitle>
                    {ReportTypeIcon[r.type] || <PulseEmoji>📌</PulseEmoji>} {t(`report.types.${r.type}`)}
                    <Badge $color={
                      r.status === "pending" ? "#F59E0B"
                      : r.status === "verified" ? "#0891B2"
                      : "#22C55E"
                    }>
                      {t(`disasterList.status.${r.status}`)}
                    </Badge>
                    <span style={{ fontSize: 10, color: "#94a3b8", fontWeight: 400 }}>{t("disasterList.citizen")}</span>
                  </ItemTitle>
                  <ItemMeta>
                    <span>{r.description.substring(0, 40)}{r.description.length > 40 ? "..." : ""}</span>
                    <span>·</span>
                    <span>
                      {t("disasterList.daysAgo", { days: Math.round((Date.now() - new Date(r.createdAt).getTime()) / 86400000) })}
                    </span>
                  </ItemMeta>
                </Item>
              ))}
            </>
          )}

          {/* EONET Events section */}
          <SectionLabel><SpinEmoji>🛰️</SpinEmoji> {t("disasterList.eonetEvents", { count: events.length })}</SectionLabel>
          {events.map((e, i) => (
            <Item
              key={e.id}
              $active={selected === e.id}
              $risk={e.riskLevel}
              $index={i}
              onClick={() =>
                setSelected(selected === e.id ? null : e.id)
              }
            >
              <ItemTitle>
                {TypeIcon[e.type] || <PulseEmoji>📍</PulseEmoji>} {t(`report.types.${e.type}`)}
                <Badge $color={riskColor[e.riskLevel] || "#94a3b8"}>
                  {e.riskLevel}
                </Badge>
              </ItemTitle>
              <ItemMeta>
                <span>{e.location}</span>
                <span>·</span>
                <span>{t("disasterList.daysAgo", { days: e.daysAgo })}</span>
              </ItemMeta>
            </Item>
          ))}
        </List>
      </Inner>
    </Wrapper>
  );
}
