import { css } from "styled-components";
import { colors } from "@/styles/theme";

export const panelHoverMotion = css`
  position: relative;
  overflow: hidden;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s ease;

  &::before,
  &::after {
    content: "";
    position: absolute;
    width: 10px;
    height: 10px;
    transition: all 0.3s ease;
    pointer-events: none;
    z-index: 2;
  }

  &::before {
    top: -1px;
    left: -1px;
    border-top: 2px solid ${colors.orange};
    border-left: 2px solid ${colors.orange};
  }

  &::after {
    bottom: -1px;
    right: -1px;
    border-bottom: 2px solid ${colors.orange};
    border-right: 2px solid ${colors.orange};
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px ${colors.orangeShadow};
  }

  &:hover::before,
  &:hover::after {
    width: 100%;
    height: 100%;
    opacity: 0.5;
  }
`;
