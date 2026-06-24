import { useMemo } from "react";
import SeamVirtualScroll from "@/components/seamVirtualScroll";
import { useDisasterStore } from "../stores/disaster";

export default function Chart3() {
  const events = useDisasterStore((s) => s.events);
  const sorted = useMemo(() =>
    [...events]
      .sort((a, b) => (a.envIndex || 50) - (b.envIndex || 50))
      .slice(0, 15)
      .map(d => ({
        location: d.location.split(",")[0],
        type: d.type,
        risk: d.riskLevel,
        envIdx: d.envIndex ?? 50,
      })),
  [events]);

  return (
    <SeamVirtualScroll
      column={[
        { title: "Location", dataIndex: "location", flex: 2 },
        { title: "Type", dataIndex: "type", flex: 1 },
        { title: "Risk", dataIndex: "risk", flex: 1 },
        {
          title: "Env", dataIndex: "envIdx",
          flex: 0.8, align: "center" as const,
          render: (i: number) => {
            const v = sorted[i]?.envIdx;
            return <span style={{ color: v < 35 ? "#EF4444" : v < 50 ? "#EAB308" : "#22C55E" }}>{v}</span>;
          },
        },
      ]}
      data={sorted}
      rowHeight={30}
    />
  );
}
