import styled from "styled-components";
import { useTranslation } from "react-i18next";

const Card = styled.div`
  position: relative;
  background: rgba(255, 245, 232, 0.65);
  border: 1px solid rgba(255, 145, 0, 0.3);
  backdrop-filter: blur(4px);
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  pointer-events: auto;
  height: calc(100% - 72px);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s ease;

  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 12px;
    height: 12px;
    border-top: 2px solid #ea580c;
    border-left: 2px solid #ea580c;
    transition: all 0.3s ease;
    pointer-events: none;
    z-index: 1;
  }
  &::after {
    content: "";
    position: absolute;
    bottom: 0;
    right: 0;
    width: 12px;
    height: 12px;
    border-bottom: 2px solid #ea580c;
    border-right: 2px solid #ea580c;
    transition: all 0.3s ease;
    pointer-events: none;
    z-index: 1;
  }
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 103, 21, 0.12);
  }
  &:hover::before,
  &:hover::after {
    width: 100%;
    height: 100%;
    opacity: 0.5;
  }
`;

const CardInner = styled.div`
  padding: 24px 24px 96px;
  overflow-y: auto;
  overflow-x: hidden;
  height: 100%;
  position: relative;
  z-index: 2;
  scrollbar-width: thin;
  scrollbar-color: rgba(234, 88, 12, 0.45) rgba(255, 245, 232, 0.4);

  &::-webkit-scrollbar {
    width: 8px;
  }
  &::-webkit-scrollbar-track {
    background: rgba(255, 245, 232, 0.4);
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(234, 88, 12, 0.45);
    border-radius: 999px;
  }
`;

const Title = styled.div`
  font-size: 22px;
  font-weight: 700;
  color: #5a4a42;
  margin-bottom: 8px;
  padding-left: 12px;
  border-left: 4px solid #fdb961;
`;

const Subtitle = styled.div`
  font-size: 14px;
  color: rgba(90, 74, 66, 0.6);
  margin-bottom: 20px;
  padding-left: 12px;
`;

const SectionTitle = styled.div`
  font-size: 16px;
  font-weight: 600;
  color: #5a4a42;
  margin-bottom: 8px;
  margin-top: 4px;
  padding-left: 8px;
  border-left: 3px solid #ea580c;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 16px;
`;

const InfoBox = styled.div`
  background: rgba(255, 245, 232, 0.5);
  border-radius: 6px;
  padding: 12px;
  border: 1px solid rgba(255, 145, 0, 0.12);
`;

const InfoLabel = styled.div`
  font-size: 11px;
  color: #94a3b8;
  margin-bottom: 2px;
`;

const InfoValue = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: #5a4a42;
`;

const FeatureList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 16px;
`;

const FeatureItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #5a4a42;
  padding: 4px 8px;
  border-radius: 4px;
  background: rgba(255, 245, 232, 0.3);
`;

const StackTag = styled.span`
  display: inline-block;
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  margin: 2px 4px 2px 0;
  background: rgba(255, 145, 0, 0.12);
  color: #ea580c;
  border: 1px solid rgba(255, 145, 0, 0.2);
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 16px;
`;

const InfoCard = styled.div`
  background: rgba(255, 245, 232, 0.5);
  border-radius: 6px;
  padding: 12px;
  border: 1px solid rgba(255, 145, 0, 0.12);
`;

const ConfidenceBadge = styled.span<{ $kind: "real" | "derived" | "simulated" }>`
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 800;
  margin: 2px 4px 2px 0;
  color: ${({ $kind }) =>
    $kind === "real" ? "#166534" : $kind === "derived" ? "#92400e" : "#5b21b6"};
  border: 1px solid ${({ $kind }) =>
    $kind === "real" ? "rgba(22, 101, 52, 0.25)" :
    $kind === "derived" ? "rgba(146, 64, 14, 0.25)" :
    "rgba(91, 33, 182, 0.22)"};
  background: ${({ $kind }) =>
    $kind === "real" ? "rgba(22, 163, 74, 0.09)" :
    $kind === "derived" ? "rgba(245, 158, 11, 0.12)" :
    "rgba(139, 92, 246, 0.09)"};
`;

const TECH_STACK_KEYS = [
  "project.techReact", "project.techVite", "project.techTypeScript",
  "project.techLeaflet", "project.techReactLeaflet", "project.techECharts",
  "project.techZustand", "project.techStyledComponents",
  "project.techCanvas2D",
];

const OBJECTIVES_KEYS = ["project.obj1", "project.obj2", "project.obj3", "project.obj4"];
const GNSS_KEYS = ["project.gnss1", "project.gnss2", "project.gnss3", "project.gnss4"];
const FEATURES_KEYS = ["project.featSkyplot", "project.featEonet", "project.featDrone", "project.featEnvKpis", "project.featWeather", "project.featRiskAnalysis"];
const SOLUTIONS_KEYS = ["project.solGalileo", "project.solNasa", "project.solAutonomous", "project.solEnv"];
const USERS_KEYS = ["project.userGov", "project.userDrone", "project.userUN", "project.userInsurance"];
const PARTNERS_KEYS = ["project.partner1", "project.partner2", "project.partner3", "project.partner4"];
const USER_TITLE_KEYS = ["project.userGovTitle", "project.userDroneTitle", "project.userUNTitle", "project.userInsuranceTitle"];
const PARTNER_TITLE_KEYS = ["project.partner1Title", "project.partner2Title", "project.partner3Title", "project.partner4Title"];

const DATA_SOURCE_LABEL_KEYS = [
  "project.dsNasaLabel", "project.dsCelestrakLabel",
  "project.dsOpenMeteoLabel", "project.dsGalileoLabel",
];
const DATA_SOURCE_DESC_KEYS = [
  "project.dsNasa", "project.dsCelestrak",
  "project.dsOpenMeteo", "project.dsGalileo",
];

export default function ProjectIntro() {
  const { t } = useTranslation();

  return (
    <div style={{ gridArea: "1 / 1 / 7 / 5", position: "relative", overflow: "hidden" }}>
      <Card>
        <CardInner>
          <Title>{t("project.title")}</Title>
          <Subtitle>{t("project.subtitle")}</Subtitle>

          <SectionTitle>Mission Decision Loop</SectionTitle>
          <FeatureList>
            <FeatureItem><strong>1. Signal</strong> NASA EONET identifies active disaster events.</FeatureItem>
            <FeatureItem><strong>2. Locate</strong> GNSS quality is checked at the incident coordinates.</FeatureItem>
            <FeatureItem><strong>3. Plan</strong> The dashboard computes nearest hub, route, ETA, fuel, and waypoints.</FeatureItem>
            <FeatureItem><strong>4. Execute</strong> Drone actions run: takeoff, search, supply drop, data upload.</FeatureItem>
            <FeatureItem><strong>5. Assess</strong> Weather and environmental risk inform the response decision.</FeatureItem>
          </FeatureList>

          <SectionTitle>Data Confidence</SectionTitle>
          <div style={{ marginBottom: 16 }}>
            <ConfidenceBadge $kind="real">REAL: NASA EONET</ConfidenceBadge>
            <ConfidenceBadge $kind="real">REAL: Open-Meteo</ConfidenceBadge>
            <ConfidenceBadge $kind="derived">DERIVED: eco-region baselines</ConfidenceBadge>
            <ConfidenceBadge $kind="simulated">SIMULATED: drone mission execution</ConfidenceBadge>
          </div>

          <SectionTitle>{t("project.objectives")}</SectionTitle>
          <FeatureList>
            {OBJECTIVES_KEYS.map((key, i) => (
              <FeatureItem key={i}>{t(key)}</FeatureItem>
            ))}
          </FeatureList>

          <SectionTitle>{t("project.africanContext")}</SectionTitle>
          <div
            style={{ fontSize: 13, color: "#5a4a42", lineHeight: 1.7, marginBottom: 16 }}
            dangerouslySetInnerHTML={{ __html: t("project.africanContextDesc") }}
          />

          <SectionTitle>{t("project.challengeTracks")}</SectionTitle>
          <Grid>
            <InfoBox>
              <InfoLabel>{t("project.challengeI")}</InfoLabel>
              <InfoValue>{t("project.challengeIValue")}</InfoValue>
              <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>
                {t("project.challengeIDesc")}
              </div>
            </InfoBox>
            <InfoBox>
              <InfoLabel>{t("project.challengeII")}</InfoLabel>
              <InfoValue>{t("project.challengeIIValue")}</InfoValue>
              <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>
                {t("project.challengeIIDesc")}
              </div>
            </InfoBox>
          </Grid>

          <SectionTitle>{t("project.gnssTech")}</SectionTitle>
          <FeatureList>
            {GNSS_KEYS.map((key, i) => (
              <FeatureItem key={i}>{t(key)}</FeatureItem>
            ))}
          </FeatureList>

          <SectionTitle>{t("project.keyFeatures")}</SectionTitle>
          <FeatureList>
            {FEATURES_KEYS.map((key, i) => (
              <FeatureItem key={i}>{t(key)}</FeatureItem>
            ))}
          </FeatureList>

          <SectionTitle>{t("project.techStack")}</SectionTitle>
          <div style={{ marginBottom: 16 }}>
            {TECH_STACK_KEYS.map((key) => (
              <StackTag key={key}>{t(key)}</StackTag>
            ))}
          </div>

          <SectionTitle>{t("project.dataSources")}</SectionTitle>
          <Grid>
            {DATA_SOURCE_LABEL_KEYS.map((labelKey, i) => (
              <InfoBox key={i}>
                <InfoLabel>{t(labelKey)}</InfoLabel>
                <div style={{ fontSize: 12, color: "#94a3b8" }}>{t(DATA_SOURCE_DESC_KEYS[i])}</div>
              </InfoBox>
            ))}
          </Grid>

          <SectionTitle>{t("project.ourSolution")}</SectionTitle>
          <div
            style={{ fontSize: 13, color: "#5a4a42", lineHeight: 1.7, marginBottom: 12 }}
            dangerouslySetInnerHTML={{ __html: t("project.solutionIntro") }}
          />
          <FeatureList style={{ marginTop: 8, marginBottom: 16 }}>
            {SOLUTIONS_KEYS.map(
              (key, i) => (
                <FeatureItem key={i} dangerouslySetInnerHTML={{ __html: t(key) }} />
              )
            )}
          </FeatureList>

          <SectionTitle>{t("project.targetUsers")}</SectionTitle>
          <InfoGrid>
            {USERS_KEYS.map((key, i) => {
              const titles = USER_TITLE_KEYS.map(tk => t(tk));
              return (
                <InfoCard key={i}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#ea580c", marginBottom: 6 }}>
                    {titles[i]}
                  </div>
                  <div style={{ fontSize: 12, color: "#64748b" }} dangerouslySetInnerHTML={{ __html: t(key) }} />
                </InfoCard>
              );
            })}
          </InfoGrid>

          <SectionTitle>{t("project.partners")}</SectionTitle>
          <InfoGrid>
            {PARTNERS_KEYS.map((key, i) => {
              const titles = PARTNER_TITLE_KEYS.map(tk => t(tk));
              return (
                <InfoCard key={i}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#ea580c", marginBottom: 6 }}>
                    {titles[i]}
                  </div>
                  <div style={{ fontSize: 12, color: "#64748b" }} dangerouslySetInnerHTML={{ __html: t(key) }} />
                </InfoCard>
              );
            })}
          </InfoGrid>

          <div
            style={{
              marginTop: 12,
              paddingTop: 12,
              borderTop: "1px solid rgba(0,0,0,0.06)",
              fontSize: 12,
              color: "#94a3b8",
              textAlign: "center",
              lineHeight: 1.6,
            }}
          >
            <div style={{ marginBottom: 6 }} dangerouslySetInnerHTML={{ __html: t("project.footerBuiltFor") }} />
            <div style={{ marginBottom: 6 }}>{t("project.footerLeveraging")}</div>
            <div style={{ fontSize: 13, color: "#5a4a42", fontWeight: 600 }}>
              {t("project.footerAuthor")}
            </div>
            <div style={{ marginTop: 8, fontSize: 11, color: "#94a3b8" }}>
              {t("project.footerContact")}
            </div>
          </div>
        </CardInner>
      </Card>
    </div>
  );
}
