import { useState, useRef, useMemo } from "react";
import styled from "styled-components";
import { useConfigStore } from "../stores";

const Wrapper = styled.div`
  display: flex;
  width: 100%;
  height: 100%;
  gap: 12px;
  pointer-events: none;
  justify-content: space-between;
`;

const Sidebar = styled.div`
  width: 220px;
  flex-shrink: 0;
  background: rgba(255, 245, 232, 0.9);
  border: 1px solid rgba(255, 145, 0, 0.25);
  backdrop-filter: blur(8px);
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: auto;
`;

const Title = styled.div`
  font-size: 18px;
  font-weight: 700;
  color: #5a4a42;
  margin-bottom: 8px;
  padding-left: 10px;
  border-left: 3px solid #fdb961;
`;

const DroneBtn = styled.button<{ $color?: string }>`
  width: 100%;
  padding: 12px 14px;
  border: 1px solid rgba(255, 145, 0, 0.2);
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  background: ${(p) => p.$color || "#348eda"};
  transition: all 0.2s;
  pointer-events: auto;

  &:hover {
    transform: translateY(-1px);
    filter: brightness(1.1);
  }
`;

const LogPanel = styled.div`
  width: 260px;
  flex-shrink: 0;
  background: rgba(255, 245, 232, 0.9);
  border: 1px solid rgba(255, 145, 0, 0.25);
  backdrop-filter: blur(8px);
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  pointer-events: auto;
`;

const LogTitle = styled.div`
  font-size: 15px;
  font-weight: 600;
  color: #5a4a42;
  margin-bottom: 8px;
  padding-left: 8px;
  border-left: 3px solid #fdb961;
  flex-shrink: 0;
`;

const LogList = styled.div`
  flex: 1;
  overflow-y: auto;
  font-size: 13px;
`;

const LogItem = styled.div`
  padding: 6px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
  color: #5a4a42;
  line-height: 1.5;
`;

const LogTime = styled.span`
  color: #94a3b8;
  margin-right: 4px;
`;

export default function DroneConsole() {
  const [logs, setLogs] = useState<string[]>([
    new Date().toLocaleString() + ": 无人机控制台已就绪",
  ]);
  const logRef = useRef<HTMLDivElement>(null);
  const setDroneAction = useConfigStore((s) => s.setDroneAction);
  const events = useConfigStore((s) => s.events);
  const gnssStatus = useConfigStore((s) => s.gnssStatus);

  const targetEvent = useMemo(() => {
    const high = events.filter((e) => e.riskLevel === "High");
    return high.length > 0 ? high[0] : events[0];
  }, [events]);

  const gnssPrefix = useMemo(() => {
    if (!gnssStatus) return "";
    const g = gnssStatus.visibleCount;
    const f = gnssStatus.fixType;
    return `Galileo ${g}/30 | ${f} | GDOP ${gnssStatus.gdop.toFixed(1)}`;
  }, [gnssStatus]);

  const addLog = (msg: string) => {
    setLogs((prev) => [...prev, new Date().toLocaleString() + ": " + msg]);
    setTimeout(() => {
      if (logRef.current) {
        logRef.current.scrollTop = logRef.current.scrollHeight;
      }
    }, 50);
  };

  const handleTakeOff = () => {
    addLog(`${gnssPrefix} | 多模GNSS定位启动，全域巡检开始`);
    if (targetEvent) {
      addLog(`🎯 目标灾害: ${targetEvent.type} @ ${targetEvent.location}`);
      addLog(`📍 GNSS坐标: Lat ${targetEvent.lat.toFixed(4)} Lon ${targetEvent.lng.toFixed(4)}`);
      addLog(`🚁 飞往目标点 | ${targetEvent.riskLevel}风险 | 危区半径约50km`);
    } else {
      addLog("🔥 发现野火点位");
      addLog("⚠️ 地面沉降隐患点1处");
    }
    setDroneAction("takeoff-" + Date.now());
  };

  const handleRescue = () => {
    addLog(`${gnssPrefix} | 红外热成像开启，AI识别人体热源`);
    if (targetEvent) {
      addLog(`🧍 红外热源锁定 @ ${targetEvent.location}`);
      addLog(`📍 Galileo SAR转发器确认坐标: Lat ${(targetEvent.lat + 0.1).toFixed(4)} Lon ${(targetEvent.lng - 0.1).toFixed(4)}`);
    } else {
      addLog("🧍 红外热源锁定被困人员坐标: Lat12.36 Lon20.59");
    }
    setDroneAction("rescue-" + Date.now());
  };

  const handleDrop = () => {
    addLog(`模块化空投仓执行精准投放 | ${gnssPrefix}`);
    if (targetEvent) {
      addLog(`📦 定点空投至 ${targetEvent.location}，投放精度<3m`);
      addLog(`✅ 物资类型: 急救包+水+卫星通信终端`);
    } else {
      addLog("📦 定点空投急救物资，投放误差<3m");
    }
    setDroneAction("drop-" + Date.now());
  };

  const handleUpload = () => {
    addLog(`数据同步: ${events.length}条灾害事件上传至G4D-RR Dashboard`);
    addLog(`${gnssPrefix} | GNSS形变数据 + 灾害点位已同步`);
    addLog(`【提示】可切换标签页查看仪表盘更新数据`);
    setDroneAction("upload-" + Date.now());
  };

  return (
    <Wrapper>
      <Sidebar>
        <Title>Drone Console</Title>
        {gnssStatus && (
          <div style={{ fontSize: 10, color: "#94a3b8", textAlign: "center", marginBottom: 4 }}>
            {gnssPrefix}
          </div>
        )}
        <DroneBtn $color="#348eda" onClick={handleTakeOff}>
          自主起飞 &amp; 航线巡检
        </DroneBtn>
        <DroneBtn $color="#27ae60" onClick={handleRescue}>
          红外搜救作业
        </DroneBtn>
        <DroneBtn $color="#e67e22" onClick={handleDrop}>
          应急物资定点空投
        </DroneBtn>
        <DroneBtn $color="#9b59b6" onClick={handleUpload}>
          数据上传G4D仪表盘
        </DroneBtn>
      </Sidebar>

      <LogPanel>
        <LogTitle>Mission Log</LogTitle>
        <LogList ref={logRef}>
          {logs.map((log, i) => (
            <LogItem key={i}>
              <LogTime>{log.split(": ")[0]}</LogTime>
              {log.split(": ").slice(1).join(": ")}
            </LogItem>
          ))}
        </LogList>
      </LogPanel>
    </Wrapper>
  );
}
