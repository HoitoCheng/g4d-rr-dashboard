import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Grid, Stars } from "@react-three/drei";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { AmbientLight, PointLight } from "./map/lights";
import SCMap from "./map";
import TypewriterText from "./components/TypewriterText";
import FadeInSection from "./components/FadeInSection";
import ScrollHint from "./components/ScrollHint";
import StatsCounter from "./components/StatsCounter";

/* ── Layout ── */
const ScrollContainer = styled.div`
  position: absolute;
  inset: 0;
  overflow-y: scroll;
  overflow-x: hidden;
  scroll-snap-type: y mandatory;
  scroll-behavior: smooth;
  z-index: 1;

  &::-webkit-scrollbar { width: 0; }
`;

const Section = styled.section<{ $bg?: string }>`
  position: relative;
  width: 100%;
  height: 100vh;
  scroll-snap-align: start;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0 10vw;
  overflow: hidden;
`;

const CanvasBackdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0.35;
`;

const ChapterTag = styled.div`
  font-size: 12px;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.35);
  margin-bottom: 16px;
`;

const Headline = styled.h2`
  font-family: "pmzd";
  font-size: clamp(28px, 5vw, 56px);
  color: #ffffff;
  text-align: center;
  max-width: 900px;
  line-height: 1.25;
  margin: 0 0 24px;
`;

const SubText = styled.p`
  font-size: clamp(14px, 2vw, 18px);
  color: rgba(255, 255, 255, 0.6);
  text-align: center;
  max-width: 700px;
  line-height: 1.7;
  margin: 0 0 40px;
`;

const HighlightBox = styled.div`
  padding: 20px 32px;
  border-left: 3px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.04);
  border-radius: 0 6px 6px 0;
  font-size: 15px;
  color: rgba(255, 255, 255, 0.7);
  max-width: 650px;
  line-height: 1.8;
`;

const StatsRow = styled.div`
  display: flex;
  gap: clamp(32px, 8vw, 80px);
  justify-content: center;
  flex-wrap: wrap;
`;

const FeatureGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
  max-width: 900px;
  width: 100%;
`;

const FeatureCard = styled.div<{ $index: number }>`
  padding: 20px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 6px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.6;
  transition: background 0.3s, border-color 0.3s;

  &:hover {
    background: rgba(255, 255, 255, 0.07);
    border-color: rgba(255, 255, 255, 0.15);
  }

  &::before {
    content: "0${({ $index }) => $index + 1}";
    display: block;
    font-family: "pmzd";
    font-size: 20px;
    color: rgba(255, 255, 255, 0.2);
    margin-bottom: 8px;
  }
`;

const DemoCard = styled.div<{ $accent: string }>`
  padding: 28px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid ${({ $accent }) => $accent}33;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;
  min-width: 260px;
  max-width: 400px;

  &:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: ${({ $accent }) => $accent}66;
    transform: translateY(-4px);
  }
`;

const DemoTitle = styled.div`
  font-family: "pmzd";
  font-size: 22px;
  color: #ffffff;
  margin-bottom: 8px;
`;

const DemoDesc = styled.div`
  font-size: 13px;
  color: rgba(255, 255, 255, 0.5);
  line-height: 1.6;
`;

const DemoRow = styled.div`
  display: flex;
  gap: 24px;
  justify-content: center;
  flex-wrap: wrap;
  max-width: 900px;
`;

const Footer = styled.div`
  position: absolute;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  text-align: center;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.3);
  line-height: 1.8;

  span { display: block; }
`;

const CenterVStack = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
`;

/* ── Component ── */

export default function NarrativeDemo() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [showScrollHint, setShowScrollHint] = useState(true);
  const [chapterHeaders, setChapterHeaders] = useState<Record<number, boolean>>({});

  /* Track which chapter is in view */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const sections = el.querySelectorAll("section");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.chapter);
            if (!isNaN(idx)) {
              setChapterHeaders((prev) => ({ ...prev, [idx]: true }));
              if (idx > 0) setShowScrollHint(false);
            }
          }
        }
      },
      { threshold: 0.5 }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* 3D Background */}
      <CanvasBackdrop>
        <Canvas camera={{ fov: 55, position: [0, 2, 16] }} dpr={[1, 1.5]}>
          <color attach="background" args={["#0a0a0f"]} />
          <Grid
            infiniteGrid
            scale={1.5}
            cellSize={0.2}
            cellThickness={0.4}
            sectionSize={1.2}
            sectionThickness={1.2}
            sectionColor="#1a2a3a"
            cellColor="#111820"
            fadeDistance={25}
          />
          <AmbientLight />
          <PointLight />
          <Stars
            fade
            count={600}
            factor={6}
            saturation={0}
            speed={1}
          />
          <SCMap />
        </Canvas>
      </CanvasBackdrop>

      {/* Narrative Scroll */}
      <ScrollContainer ref={containerRef}>
        {/* ── Chapter 1: The Crisis ── */}
        <Section data-chapter={0}>
          <CenterVStack>
            <FadeInSection delay={0.3}>
              <ChapterTag>{t("demo0.chapter1_title")}</ChapterTag>
            </FadeInSection>
            <FadeInSection delay={0.6}>
              <Headline>
                <TypewriterText
                  text={t("demo0.chapter1_headline")}
                  speed={45}
                  delay={800}
                />
              </Headline>
            </FadeInSection>
            <FadeInSection delay={2.5}>
              <SubText>{t("demo0.chapter1_sub")}</SubText>
            </FadeInSection>
            <FadeInSection delay={3.0} direction="up">
              <StatsRow>
                <StatsCounter
                  value={t("demo0.chapter1_stat1")}
                  label={t("demo0.chapter1_stat1_label")}
                  color="#EF4444"
                  visible={chapterHeaders[0]}
                />
                <StatsCounter
                  value={t("demo0.chapter1_stat2")}
                  label={t("demo0.chapter1_stat2_label")}
                  color="#F97316"
                  visible={chapterHeaders[0]}
                />
                <StatsCounter
                  value={t("demo0.chapter1_stat3")}
                  label={t("demo0.chapter1_stat3_label")}
                  color="#EAB308"
                  visible={chapterHeaders[0]}
                />
              </StatsRow>
            </FadeInSection>
          </CenterVStack>
          {showScrollHint && <ScrollHint text={t("demo0.scroll_hint")} />}
        </Section>

        {/* ── Chapter 2: The Challenge ── */}
        <Section data-chapter={1}>
          <CenterVStack>
            <FadeInSection direction="up">
              <ChapterTag>{t("demo0.chapter2_title")}</ChapterTag>
            </FadeInSection>
            <FadeInSection direction="up" delay={0.2}>
              <Headline>
                {chapterHeaders[1] && (
                  <TypewriterText
                    text={t("demo0.chapter2_headline")}
                    speed={40}
                    delay={200}
                  />
                )}
              </Headline>
            </FadeInSection>
            <FadeInSection direction="up" delay={0.6}>
              <SubText>{t("demo0.chapter2_sub")}</SubText>
            </FadeInSection>
            <FadeInSection direction="up" delay={1.0}>
              <HighlightBox>
                {t("demo0.chapter2_highlight")}
              </HighlightBox>
            </FadeInSection>
          </CenterVStack>
        </Section>

        {/* ── Chapter 3: The Technology ── */}
        <Section data-chapter={2}>
          <CenterVStack>
            <FadeInSection direction="up">
              <ChapterTag>{t("demo0.chapter3_title")}</ChapterTag>
            </FadeInSection>
            <FadeInSection direction="up" delay={0.2}>
              <Headline>
                {chapterHeaders[2] && (
                  <TypewriterText
                    text={t("demo0.chapter3_headline")}
                    speed={35}
                    delay={200}
                  />
                )}
              </Headline>
            </FadeInSection>
            <FadeInSection direction="up" delay={0.6}>
              <SubText>{t("demo0.chapter3_sub")}</SubText>
            </FadeInSection>
            <FadeInSection direction="up" delay={1.0}>
              <StatsRow>
                <StatsCounter
                  value={t("demo0.chapter3_sat")}
                  label={t("demo0.chapter3_sat_label")}
                  color="#3B82F6"
                  visible={chapterHeaders[2]}
                />
                <StatsCounter
                  value={t("demo0.chapter3_const")}
                  label={t("demo0.chapter3_const_label")}
                  color="#22C55E"
                  visible={chapterHeaders[2]}
                />
              </StatsRow>
            </FadeInSection>
          </CenterVStack>
        </Section>

        {/* ── Chapter 4: G4D-RR Dashboard ── */}
        <Section data-chapter={3}>
          <CenterVStack>
            <FadeInSection direction="up">
              <ChapterTag>{t("demo0.chapter4_title")}</ChapterTag>
            </FadeInSection>
            <FadeInSection direction="up" delay={0.2}>
              <Headline style={{ fontSize: "clamp(24px, 4vw, 48px)" }}>
                {chapterHeaders[3] && (
                  <TypewriterText
                    text={t("demo0.chapter4_headline")}
                    speed={30}
                    delay={200}
                  />
                )}
              </Headline>
            </FadeInSection>
            <FadeInSection direction="up" delay={0.6}>
              <SubText>{t("demo0.chapter4_sub")}</SubText>
            </FadeInSection>
            <FadeInSection direction="up" delay={1.0}>
              <FeatureGrid>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <FeatureCard key={i} $index={i}>
                    {t(`demo0.chapter4_feat${i + 1}`)}
                  </FeatureCard>
                ))}
              </FeatureGrid>
            </FadeInSection>
          </CenterVStack>
        </Section>

        {/* ── Chapter 5: The Impact ── */}
        <Section data-chapter={4}>
          <CenterVStack>
            <FadeInSection direction="up">
              <ChapterTag>{t("demo0.chapter5_title")}</ChapterTag>
            </FadeInSection>
            <FadeInSection direction="up" delay={0.2}>
              <Headline>
                {chapterHeaders[4] && (
                  <TypewriterText
                    text={t("demo0.chapter5_headline")}
                    speed={40}
                    delay={200}
                  />
                )}
              </Headline>
            </FadeInSection>
            <FadeInSection direction="up" delay={0.6}>
              <SubText>{t("demo0.chapter5_sub")}</SubText>
            </FadeInSection>
            <FadeInSection direction="up" delay={1.0}>
              <StatsRow>
                <StatsCounter
                  value={t("demo0.chapter5_stat1")}
                  label={t("demo0.chapter5_stat1_label")}
                  color="#A855F7"
                  visible={chapterHeaders[4]}
                />
                <StatsCounter
                  value={t("demo0.chapter5_stat2")}
                  label={t("demo0.chapter5_stat2_label")}
                  color="#3B82F6"
                  visible={chapterHeaders[4]}
                />
                <StatsCounter
                  value={t("demo0.chapter5_stat3")}
                  label={t("demo0.chapter5_stat3_label")}
                  color="#22C55E"
                  visible={chapterHeaders[4]}
                />
              </StatsRow>
            </FadeInSection>
          </CenterVStack>
        </Section>

        {/* ── Chapter 6: Explore the Platform ── */}
        <Section data-chapter={5}>
          <CenterVStack>
            <FadeInSection direction="up">
              <ChapterTag>{t("demo0.chapter6_title")}</ChapterTag>
            </FadeInSection>
            <FadeInSection direction="up" delay={0.2}>
              <Headline>
                {chapterHeaders[5] && (
                  <TypewriterText
                    text={t("demo0.chapter6_headline")}
                    speed={40}
                    delay={200}
                  />
                )}
              </Headline>
            </FadeInSection>
            <FadeInSection direction="up" delay={0.6}>
              <SubText>{t("demo0.chapter6_sub")}</SubText>
            </FadeInSection>
            <FadeInSection direction="up" delay={1.0}>
              <DemoRow>
                <DemoCard
                  $accent="#3B82F6"
                  onClick={() => navigate("/demo1")}
                >
                  <DemoTitle>{t("demo0.chapter6_demo1")}</DemoTitle>
                  <DemoDesc>{t("demo0.chapter6_demo1_desc")}</DemoDesc>
                </DemoCard>
                <DemoCard
                  $accent="#22C55E"
                  onClick={() => navigate("/demo2")}
                >
                  <DemoTitle>{t("demo0.chapter6_demo2")}</DemoTitle>
                  <DemoDesc>{t("demo0.chapter6_demo2_desc")}</DemoDesc>
                </DemoCard>
              </DemoRow>
            </FadeInSection>
          </CenterVStack>

          <Footer>
            <span>{t("demo0.built_for")}</span>
            <span>{t("demo0.leveraging")}</span>
            <span>{t("demo0.author")}</span>
          </Footer>
        </Section>
      </ScrollContainer>
    </>
  );
}
