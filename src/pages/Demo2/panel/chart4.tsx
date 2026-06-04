import styled from "styled-components";
import NumberAnimation from "@/components/numberAnimation";
import { useConfigStore } from "../stores";
import { getAvgEnvIndex, getEnvStats } from "@/disasterData";
import { useMemo } from "react";

const Wrapper = styled.div`
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: repeat(2, minmax(0, 1fr));
  gap: 16px;
`;

const Statistics1 = styled.div`
  display: flex;
  align-items: center;
  color: rgba(255, 255, 255, 0.8);
`;

const Statistics1Number = styled(NumberAnimation)`
  font-size: 24px;
  font-weight: 600;
  color: #3061db;
  text-shadow: 0 0 10px currentColor;
`;

const Statistics2Number = styled(NumberAnimation)`
  font-size: 20px;
  font-weight: 600;
  color: #bdcfff;
`;

const CompanyIcon = styled.div`
  margin-right: 8px;
  border-radius: 999px;
  border: 1px solid #3061db;
  padding: 0.5em;
  font-size: 2em;
  box-shadow: 0 0 10px #3061db;

  svg {
    display: block;
  }
`;

const Item = styled.div`
  display: flex;
  gap: 4px;
  align-items: baseline;
`;

const envIcons = [
  {
    icon: (
      <svg viewBox="0 0 1024 1024" width="1em" height="1em" fill="currentColor">
        <path d="M512 64c247.424 0 448 200.576 448 448s-200.576 448-448 448S64 759.424 64 512 264.576 64 512 64z m0 64C299.925333 128 128 299.925333 128 512s171.925333 384 384 384 384-171.925333 384-384S724.074667 128 512 128z"/>
        <path d="M640 512a128 128 0 1 1-256 0 128 128 0 0 1 256 0z"/>
      </svg>
    ),
  },
  {
    icon: (
      <svg viewBox="0 0 1024 1024" width="1em" height="1em" fill="currentColor">
        <path d="M544 64l64 256 128-64L608 448h320L576 832l96 288-352-224L64 960l192-352L0 448h320l128-256z"/>
      </svg>
    ),
  },
  {
    icon: (
      <svg viewBox="0 0 1024 1024" width="1em" height="1em" fill="currentColor">
        <path d="M832 64a64 64 0 0 1 64 64v768a64 64 0 0 1-64 64H192a64 64 0 0 1-64-64V128a64 64 0 0 1 64-64h640zm-64 128H256v128h512V192zm0 192H256v448h512V384z"/>
      </svg>
    ),
  },
  {
    icon: (
      <svg viewBox="0 0 1024 1024" width="1em" height="1em" fill="currentColor">
        <path d="M512 85.333c235.648 0 426.667 191.019 426.667 426.667S747.648 938.667 512 938.667 85.333 747.648 85.333 512 276.352 85.333 512 85.333z m0 85.334c-188.544 0-341.333 152.789-341.333 341.333s152.789 341.333 341.333 341.333 341.333-152.789 341.333-341.333S700.544 170.667 512 170.667zM469.333 256v256h106.334V256H469.333z m0 341.333v106.334h106.334V597.333H469.333z"/>
      </svg>
    ),
  },
];

export default function Chart4() {
  const events = useConfigStore((s) => s.events);
  const stats = useMemo(() => getEnvStats(events), [events]);
  const avgEnvIndex = useMemo(() => getAvgEnvIndex(events), [events]);

  const envData = useMemo(() => [
    { label: "Env Index", value: avgEnvIndex, unit: "", label2: "Health", value2: avgEnvIndex > 50 ? "Fair" : "Poor", unit2: "" },
    { label: "NDVI", value: parseFloat(stats.avgNdvi) * 100, unit: "%", label2: "Vegetation", value2: stats.avgNdvi, unit2: "" },
    { label: "Soil Moisture", value: stats.avgMoisture, unit: "%", label2: "H₂O Content", value2: stats.avgMoisture, unit2: "%" },
    { label: "Water Stress", value: stats.avgWaterStress, unit: "%", label2: "Stress Level", value2: stats.avgWaterStress > 60 ? "High" : "Moderate", unit2: "" },
  ], [avgEnvIndex, stats]);

  return (
    <Wrapper>
      {envData.map((el, i) => (
        <Statistics1 key={i}>
          <CompanyIcon>{envIcons[i]?.icon}</CompanyIcon>
          <div>
            <Item>
              <span>{el.label}</span>
              <Statistics1Number
                value={el.value}
                options={{ maximumFractionDigits: el.value < 10 ? 1 : 0 }}
              />
              <span>{el.unit}</span>
            </Item>
            <Item>
              <span>{el.label2}</span>
              <Statistics2Number
                value={typeof el.value2 === 'string' ? (el.value2 === 'Fair' ? 2 : el.value2 === 'Poor' ? 1 : el.value2 === 'High' ? 3 : 0) : el.value2}
                options={{ maximumFractionDigits: 0 }}
              />
              <span style={{ fontSize: 12, marginLeft: 2 }}>{el.unit2}</span>
            </Item>
          </div>
        </Statistics1>
      ))}
    </Wrapper>
  );
}
