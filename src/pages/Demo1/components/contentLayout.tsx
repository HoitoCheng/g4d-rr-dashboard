import styled from "styled-components";
import { colors, radius } from "@/styles/theme";
import { panelHoverMotion } from "@/styles/panelStyles";

export const GridWrapper = styled.div`
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-template-rows: repeat(6, minmax(0, 1fr));
  gap: 20px;
  padding: 20px;
  animation: fadeIn 0.35s ease-out;

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;

export const ContentFade = styled.div`
  animation: contentFade 0.35s ease-out;
  @keyframes contentFade {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;

export const Card = styled.div`
  position: relative;
  background: ${colors.cream};
  border: 1px solid ${colors.orangeBorder};
  padding: 15px;
  backdrop-filter: blur(4px);
  border-radius: ${radius};
  display: flex;
  flex-direction: column;
  pointer-events: auto;
  z-index: 9999;

  ${panelHoverMotion}
`;

export const CardTitle = styled.div`
  font-size: 20px;
  margin-bottom: 10px;
  padding-left: 10px;
  border-left: 4px solid ${colors.gold};
  color: ${colors.textPrimary};

  span {
    font-size: 13px;
    color: ${colors.textMuted};
    font-weight: normal;
  }
`;
