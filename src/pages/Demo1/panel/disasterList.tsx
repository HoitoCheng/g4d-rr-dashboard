import styled from "styled-components";
import { useConfigStore } from "../stores";

const Wrapper = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  pointer-events: none;
  padding: 10px 0 10px 10px;
`;

const Inner = styled.div`
  background: rgba(255, 245, 232, 0.9);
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

const TypeIcon: Record<string, string> = {
  Flood: "🌊",
  Wildfire: "🔥",
  Drought: "🏜️",
};

const riskColor: Record<string, string> = {
  High: "#ef4444",
  Medium: "#eab308",
  Low: "#22C55E",
};

export default function DisasterList() {
  const selected = useConfigStore((s) => s.selectedDisasterId);
  const setSelected = (id: string | null) =>
    useConfigStore.setState({ selectedDisasterId: id });
  const events = useConfigStore((s) => s.events);

  return (
    <Wrapper>
      <Inner>
        <Header>
          Disaster Events
          <span>{events.length} active</span>
        </Header>
        <List>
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
                {TypeIcon[e.type] || "📍"} {e.type}
                <Badge $color={riskColor[e.riskLevel] || "#94a3b8"}>
                  {e.riskLevel}
                </Badge>
              </ItemTitle>
              <ItemMeta>
                <span>{e.location}</span>
                <span>·</span>
                <span>{e.daysAgo}d ago</span>
              </ItemMeta>
            </Item>
          ))}
        </List>
      </Inner>
    </Wrapper>
  );
}
