import SeamVirtualScroll from "@/components/seamVirtualScroll";
import { mockData } from "@/disasterData";

const sorted = [...mockData]
  .sort((a, b) => (a.envIndex || 50) - (b.envIndex || 50))
  .slice(0, 20)
  .map(d => ({
    location: d.location.split(",")[0],
    type: d.type,
    risk: d.riskLevel,
    envIdx: d.envIndex ?? 50,
    degradation: d.landDegradation || "Low",
  }));

export default function Chart4() {
  return (
    <SeamVirtualScroll
      column={[
        { title: "Location", dataIndex: "location", flex: 2 },
        { title: "Type", dataIndex: "type", flex: 1 },
        { title: "Risk", dataIndex: "risk", flex: 1 },
        {
          title: "Env",
          dataIndex: "envIdx",
          flex: 0.8,
          align: "center" as const,
          render: (i: number) => {
            const v = sorted[i]?.envIdx;
            const color = v < 35 ? "#EF4444" : v < 50 ? "#EAB308" : "#22C55E";
            return <span style={{ color }}>{v}</span>;
          },
        },
      ]}
      data={sorted}
      rowHeight={32}
    />
  );
}
