import SeamVirtualScroll from "@/components/seamVirtualScroll";
import { useConfigStore } from "../stores";
import { useMemo } from "react";

export default function Chart6() {
  const events = useConfigStore((s) => s.events);

  const data = useMemo(() =>
    events.slice(0, 50).map((event, idx) => ({
      value1: idx + 1,
      value2: event.type,
      value3: event.location.substring(0, 30),
      value4: event.riskLevel,
      value5: (
        <span
          style={{
            color:
              event.riskLevel === "High"
                ? "#ea580c"
                : event.riskLevel === "Medium"
                  ? "#ffa800"
                  : "#22c55e",
          }}>
          {event.riskLevel}
        </span>
      ),
    })),
  [events]);

  return (
    <SeamVirtualScroll
      rowHeight={50}
      styles={{
        header: { color: "rgba(255, 255, 255, 0.6)" },
        body: { color: "#3061DB" },
      }}
      column={[
        { title: "#", dataIndex: "value1", noScroll: true },
        { title: "Type", dataIndex: "value2", align: "center", noScroll: true },
        { title: "Location", dataIndex: "value3", align: "left", noScroll: true },
        { title: "Risk Level", dataIndex: "value5", align: "right", noScroll: true },
      ]}
      data={data}
    />
  );
}
