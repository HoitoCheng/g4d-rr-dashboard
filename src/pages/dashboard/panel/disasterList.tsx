import { LocateFixed, LocateOff } from "lucide-react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { useDisasterStore } from "../stores/disaster";
import { SkeletonList } from "../components/Skeleton";
import DisasterIcon from "../components/DisasterIcon";

const Wrapper = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  pointer-events: none;

`;

const Inner = styled.div`
  background: white;
  height: 100%;
  display: flex;
  flex-direction: column;
  pointer-events: auto;
  overflow: hidden;
`;

const Header = styled.div`
  display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap;
  gap:8px; padding:16px; border-bottom:1px solid #dde5e7;
  font-size:16px; font-weight:600;
  small {display:block; margin-top:4px; font-size:12px; font-weight:400; color:#52646b}
`;

const NavToggle = styled.button`
  && {display:flex; align-items:center; gap:6px; padding:8px;
    font-size:13px; font-weight:500; color:#52646b; border-radius:4px}
  &&[aria-pressed=true] {color:#a83906; background:#fff3ea}
`;

const List = styled.div`
  flex:1; overflow-y:auto;
`;

const Item = styled.button`
  && {display:block; width:100%; padding:12px 16px; text-align:start;
    border-bottom:1px solid #edf0f1; line-height:1.5; overflow-wrap:anywhere}
  &&[aria-pressed=true] {background:#fff3ea; box-shadow:inset 3px 0 #b74108}
  &&[aria-pressed=true]:dir(rtl) {box-shadow:inset -3px 0 #b74108}
`;

const ItemTitle = styled.span`
  display:flex; align-items:center; gap:8px; font-weight:600;
  svg {color:#47636c}
`;

const Badge = styled.span<{ $color: string }>`
  display:inline-flex; align-items:center; gap:6px; margin-inline-start:auto;
  font-size:12px; font-weight:500; color:#344951;
  &::before {content:""; width:8px; height:8px; border-radius:50%; background:${p=>p.$color}; flex-shrink:0}
`;

const ItemMeta = styled.span`
  display:grid; grid-template-columns:1fr auto; align-items:start; gap:12px;
  margin-top:4px; padding-inline-start:26px; font-size:13px; color:#52646b;
  span:last-child {white-space:nowrap}
`;

const riskColor: Record<string, string> = {
  High: "#ce4139", Medium: "#e58a1c", Low: "#188466",
};

const SectionLabel = styled.div`
  font-size:12px; font-weight:600; color:#47636c;
  padding:8px 16px; background:#f3f6f7;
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
          <div>
            {t("disasterList.title")}
            <small>{t("disasterList.activeCount", { count: events.length + activeCitizenReports.length })}</small>
          </div>
          <NavToggle aria-pressed={autoNavigate} onClick={() => setAutoNavigate(!autoNavigate)}>
            {autoNavigate ? <LocateFixed size={16}/> : <LocateOff size={16}/>}
            {t(autoNavigate ? "disasterList.autoNavigateOn" : "disasterList.autoNavigateOff")}
          </NavToggle>
        </Header>
        <List>
          {/* Citizen Reports section */}
          {activeCitizenReports.length > 0 && (
            <>
              <SectionLabel>{t("disasterList.citizenReports", { count: activeCitizenReports.length })}</SectionLabel>
              {activeCitizenReports.map((r) => (
                <Item
                  key={r.id}
                  aria-pressed={selected === r.id}
                  onClick={() => {
                    const nextId = selected === r.id ? null : r.id;
                    useDisasterStore.setState({
                      selectedDisasterId: nextId,
                      autoNavigate: nextId !== null,
                    });
                  }}
                >
                  <ItemTitle>
                    <DisasterIcon type={r.type}/> {t(`report.types.${r.type}`)}
                    <Badge $color={
                      r.status === "pending" ? "#F59E0B"
                      : r.status === "verified" ? "#0891B2"
                      : "#22C55E"
                    }>
                      {t(`disasterList.status.${r.status}`)}
                    </Badge>
                  </ItemTitle>
                  <ItemMeta>
                    <span>{r.description.substring(0, 40)}{r.description.length > 40 ? "..." : ""}</span>
                    <span>
                      {t("disasterList.daysAgo", { days: Math.round((Date.now() - new Date(r.createdAt).getTime()) / 86400000) })}
                    </span>
                  </ItemMeta>
                </Item>
              ))}
            </>
          )}

          {/* EONET Events section */}
          <SectionLabel>{t("disasterList.eonetEvents", { count: events.length })}</SectionLabel>
          {events.map((e) => (
            <Item
              key={e.id}
              aria-pressed={selected === e.id}
              onClick={() =>
                setSelected(selected === e.id ? null : e.id)
              }
            >
              <ItemTitle>
                <DisasterIcon type={e.type}/> {t(`report.types.${e.type}`, e.type)}
                <Badge $color={riskColor[e.riskLevel] || "#94a3b8"}>
                  {t("charts." + e.riskLevel, e.riskLevel)}
                </Badge>
              </ItemTitle>
              <ItemMeta>
                <span>{e.location}</span>
                <span>{t("disasterList.daysAgo", { days: e.daysAgo })}</span>
              </ItemMeta>
            </Item>
          ))}
        </List>
      </Inner>
    </Wrapper>
  );
}
