import { useState } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { useDisasterStore, type ReportType } from "../stores/disaster";
import { X } from "lucide-react";
import DisasterIcon from "../components/DisasterIcon";

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
  animation: fadeIn 0.2s ease-out;

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
`;

const Card = styled.div`
  background: #fff;
  border: 1px solid #dde5e7;
  border-radius: 8px;
  box-sizing:border-box;
  width: 536px;
  max-width: 90vw;
  max-height: 85vh;
  overflow-y: auto;
  padding: 24px;
  @media(max-width:520px){padding:16px}
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
  animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  @keyframes slideUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;

const Title = styled.div`
  font-size: 22px;
  font-weight: 700;
  color: #223238;
  margin-bottom: 4px;
`;

const Subtitle = styled.div`
  font-size: 13px;
  color: #52646b;
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #223238;
  margin-bottom: 6px;
  margin-top: 16px;
`;

const Row = styled.div`
  display:grid; gap:8px; grid-template-columns:repeat(5,minmax(0,1fr));
  @media(max-width:520px){grid-template-columns:repeat(3,minmax(0,1fr))}
`;

const TypeBtn = styled.button`
  display:grid; justify-items:center; align-content:center; gap:6px;
  padding:12px 4px; border:1px solid #d2dcde; border-radius:6px;
  background:white; color:#344951; font-size:13px; cursor:pointer;
  overflow-wrap:anywhere;
  &:hover {background:#f3f6f7}
  &[aria-pressed=true] {border-color:#b74108; color:#a83906; background:#fff3ea}
`;

const Input = styled.input`
  width: 100%;
  padding: 10px 14px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.7);
  color: #223238;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.15s ease-out;

  &:focus {
    border-color: #ea580c;
  }
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 10px 14px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.7);
  color: #223238;
  outline: none;
  box-sizing: border-box;
  resize: vertical;
  min-height: 80px;
  font-family: inherit;
  transition: border-color 0.15s ease-out;

  &:focus {
    border-color: #ea580c;
  }
`;

const CoordRow = styled.div`
  display: flex;
  gap: 10px;
`;

const CoordField = styled.div`
  flex: 1;
`;

const Actions = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 24px;
`;

const SubmitBtn = styled.button<{ $disabled: boolean }>`
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 700;
  color: #fff;
  background: ${(p) => (p.$disabled ? "#ccc" : "#b74108")};
  cursor: ${(p) => (p.$disabled ? "not-allowed" : "pointer")};
  transition: opacity 0.15s;
  &:hover { opacity: ${(p) => (p.$disabled ? 1 : 0.9)}; }
`;

const CancelBtn = styled.button`
  padding: 12px 24px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  color: #64748b;
  background: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.15s;
  &:hover { background: rgba(0, 0, 0, 0.04); }
`;

const CloseBtn = styled.button`
  position: absolute;
  top: 0;
  inset-inline-end: 0;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.04);
  cursor: pointer;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #52646b;
  transition: all 0.15s;
  &:hover { background: rgba(0, 0, 0, 0.08); color: #223238; }
`;

const REPORT_TYPES: ReportType[] = ["Flood", "Wildfire", "Drought", "Storm", "Other"];

export default function ReportForm() {
  const { t } = useTranslation();
  const close = () => useDisasterStore.setState({ reportFormOpen: false });
  const submit = useDisasterStore((s) => s.submitCitizenReport);

  const [type, setType] = useState<ReportType>("Flood");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [description, setDescription] = useState("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");

  const valid = type && lat.trim() && lng.trim() && description.trim();
  const latNum = parseFloat(lat);
  const lngNum = parseFloat(lng);
  const coordsValid = !isNaN(latNum) && !isNaN(lngNum) && latNum >= -40 && latNum <= 40 && lngNum >= -25 && lngNum <= 60;

  const handleSubmit = () => {
    if (!valid || !coordsValid) return;
    submit({
      type,
      lat: latNum,
      lng: lngNum,
      description: description.trim(),
      reporterName: name.trim() || undefined,
      contact: contact.trim() || undefined,
    });
  };

  return (
    <Overlay onClick={close}>
      <Card onClick={(e) => e.stopPropagation()}>
        <div style={{ position: "relative" }}>
          <CloseBtn aria-label={t("report.cancel")} onClick={close}><X size={18}/></CloseBtn>
          <Title>{t("report.title")}</Title>
          <Subtitle>{t("report.subtitle")}</Subtitle>
        </div>

        <Label>{t("report.disasterType")}</Label>
        <Row>
          {REPORT_TYPES.map(key => (
            <TypeBtn key={key} aria-pressed={type === key} onClick={() => setType(key)}>
              <DisasterIcon type={key} size={20}/> {t(`report.types.${key}`)}
            </TypeBtn>
          ))}
        </Row>

        <Label>{t("report.location")}</Label>
        <CoordRow>
          <CoordField>
            <Input placeholder={t("report.latPlaceholder")} value={lat} onChange={(e) => setLat(e.target.value)} />
          </CoordField>
          <CoordField>
            <Input placeholder={t("report.lngPlaceholder")} value={lng} onChange={(e) => setLng(e.target.value)} />
          </CoordField>
        </CoordRow>
        {lat && lng && !coordsValid && (
          <div style={{ fontSize: 11, color: "#EF4444", marginTop: 4 }}>
            {t("report.boundsWarning")}
          </div>
        )}

        <Label>{t("report.description")}</Label>
        <Textarea
          placeholder={t("report.descPlaceholder")}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <Label>{t("report.name")}</Label>
        <Input placeholder={t("report.namePlaceholder")} value={name} onChange={(e) => setName(e.target.value)} />

        <Label>{t("report.contact")}</Label>
        <Input placeholder={t("report.contactPlaceholder")} value={contact} onChange={(e) => setContact(e.target.value)} />

        <Actions>
          <CancelBtn onClick={close}>{t("report.cancel")}</CancelBtn>
          <SubmitBtn $disabled={!valid || !coordsValid} onClick={handleSubmit}>
            {t("report.submit")}
          </SubmitBtn>
        </Actions>
      </Card>
    </Overlay>
  );
}
