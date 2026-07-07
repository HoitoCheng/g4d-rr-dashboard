import type { ComponentProps } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import StatsBar from "../components/StatsBar";

const TitleWrapper = styled.div`
  position: relative;
  width: 100%;
  height: 90px;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 5;
`;

const Title = styled.div`
  font-size: 36px;
  letter-spacing: 8px;
  color: #fff;
  text-shadow: 0 8px 10px rgba(255, 145, 0, 0.8);
  font-weight: 700;
  background: linear-gradient(to bottom, #ea580c, #ff9100);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-align: center;
  position: relative;
  z-index: 1;

  @media (max-width: 1100px) {
    font-size: 30px;
    letter-spacing: 6px;
  }
`;

const Bg = styled.svg.attrs<ComponentProps<"svg">>({
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 1920 82",
  width: "100%",
  height: "100%",
  preserveAspectRatio: "none",
  children: (
    <>
      <defs>
        <radialGradient id="radialGradient" cx="50%" cy="50%" fx="100%" fy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="1" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="svgline-1">
          <circle r="100" cx="0" cy="0" fill="url(#radialGradient)">
            <animateMotion
              begin="0s" dur="3s"
              path="M0,60 L620,60 L670,80 L960,80"
              rotate="auto"
              keyPoints="0;1"
              keyTimes="0;1"
              repeatCount="indefinite"
            />
          </circle>
        </mask>
        <mask id="svgline-2">
          <circle r="100" cx="0" cy="0" fill="url(#radialGradient)">
            <animateMotion
              begin="0s" dur="3s"
              path="M1920,60 L1300,60 L1250,80 L960,80"
              rotate="auto"
              keyPoints="0;1"
              keyTimes="0;1"
              repeatCount="indefinite"
            />
          </circle>
        </mask>
      </defs>
      <path d="M0,0 L1920,0 L1920,60 L1300,60 L1250,80 L670,80 L620,60 L0,60 Z" fill="rgb(255, 245, 232)" />
      <path d="M0,60 L620,60 L670,80 L1250,80 L1300,60 L1920,60" fill="none" stroke="rgb(234, 88, 12)" strokeWidth="1" />
      <path d="M0,60 L620,60 L670,80 L960,80" fill="none" stroke="#ff6715" strokeWidth="4" mask="url(#svgline-1)" />
      <path d="M1920,60 L1300,60 L1250,80 L960,80" fill="none" stroke="#ff6715" strokeWidth="4" mask="url(#svgline-2)" />
    </>
  ),
})`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
`;

const Subtitle = styled.div`
  font-size: 12px;
  letter-spacing: 0;
  text-align: center;
  color: rgba(255, 145, 0, 0.6);
  margin-top: -5px;
  font-weight: 400;
`;


const Signature = styled.div`
  position: absolute;
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  color: rgba(90, 74, 66, 0.75);
  font-style: italic;
  font-family: "Brush Script MT", cursive, sans-serif;
  letter-spacing: 0.5px;

  @media (max-width: 1100px) {
    display: none;
  }
`;

const LogoImg = styled.img`
  width: 28px;
  height: 28px;
  border-radius: 4px;
  object-fit: contain;
`;

const LangSwitcher = styled.div`
  position: absolute;
  right: 56px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 10;

  @media (max-width: 1100px) {
    right: 24px;
  }
`;

const LangSelect = styled.select`
  padding: 8px 14px;
  border: 1px solid rgba(234, 88, 12, 0.4);
  border-radius: 8px;
  background: rgba(255, 245, 232, 0.9);
  color: #5a4a42;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  outline: none;
  font-family: inherit;
  backdrop-filter: blur(4px);
  pointer-events: auto;
  min-width: 120px;

  &:hover { border-color: #ea580c; background: rgba(255, 245, 232, 1); }
  &:focus { border-color: #ea580c; box-shadow: 0 0 0 3px rgba(234, 88, 12, 0.15); }
`;

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "ar", label: "العربية" },
  { code: "sw", label: "Kiswahili" },
  { code: "pt", label: "Português" },
];

export default function Header(props: ComponentProps<typeof TitleWrapper>) {
  const { t, i18n } = useTranslation();

  return (
    <TitleWrapper {...props}>
      <Bg />
      <Signature>
        <LogoImg src={new URL("/favicon.png?v=2", import.meta.url).href} alt="G4D-RR" />
        — Hoito Cheng
      </Signature>
      <div>
        <Title>{t("header.title")}</Title>
        <Subtitle>{t("header.subtitle")}</Subtitle>
      </div>
      <LangSwitcher>
        <LangSelect
          value={i18n.language}
          onChange={(e) => i18n.changeLanguage(e.target.value)}
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.label}
            </option>
          ))}
        </LangSelect>
      </LangSwitcher>
      <StatsBar />
    </TitleWrapper>
  );
}
