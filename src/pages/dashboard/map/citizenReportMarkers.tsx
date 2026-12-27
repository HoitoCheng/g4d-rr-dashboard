import { useTranslation } from "react-i18next";
import { Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { useDisasterStore, type CitizenReport } from "../stores/disaster";

const REPORT_ICON = L.divIcon({
  className: "",
  html: `
    <div style="position:relative;width:30px;height:30px">
      <div style="position:absolute;top:0;left:0;width:30px;height:30px;display:flex;align-items:center;justify-content:center;">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#0891B2" stroke="#FFFFFF" stroke-width="1.5"/>
          <path d="M12 9c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z" fill="#FFFFFF"/>
          <path d="M8 11h8v2H8z" fill="#FFFFFF"/>
          <path d="M10 11v4h4v-4" fill="none" stroke="#FFFFFF" stroke-width="1"/>
        </svg>
      </div>
    </div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 30],
});

const STATUS_COLORS: Record<string, string> = {
  pending: "#F59E0B",
  verified: "#0891B2",
  resolved: "#22C55E",
};

const REPORT_EMOJI: Record<string, string> = {
  Flood: "🌊", Wildfire: "🔥", Drought: "🏜️", Storm: "🌀", Other: "📌",
};

function CitizenMarker({ report }: { report: CitizenReport }) {
  const { t } = useTranslation();
  const daysAgo = Math.round(
    (Date.now() - new Date(report.createdAt).getTime()) / 86400000
  );

  return (
    <Marker
      position={[report.lat, report.lng]}
      icon={REPORT_ICON}
    >
      <Popup>
        <div style={{ fontFamily: "-apple-system,BlinkMacSystemFont,Inter,sans-serif", minWidth: 200 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
            <span style={{ fontSize: 18 }}>{REPORT_EMOJI[report.type] || "📌"}</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: "#0F172A" }}>
              {t("geoPopup.report", "Citizen Report")} · {t("report.types." + report.type, report.type)}
            </span>
          </div>
          <div style={{
            display: "inline-block",
            padding: "0 8px",
            borderRadius: 999,
            fontSize: 10,
            fontWeight: 600,
            color: "#fff",
            background: STATUS_COLORS[report.status] || "#94a3b8",
            marginBottom: 6,
          }}>
            {t("disasterList.status." + report.status, report.status)}
          </div>
          <div style={{ fontSize: 12, color: "#64748B", marginBottom: 8 }}>
            {report.description}
          </div>
          <div style={{ fontSize: 11, color: "#94A3B8", borderTop: "1px solid #E2E8F0", paddingTop: 6 }}>
            <div>📍 {report.lat.toFixed(4)}, {report.lng.toFixed(4)}</div>
            <div>📅 {daysAgo === 0 ? t("weather.today") : t("disasterList.daysAgo", { days: daysAgo })}</div>
            {report.reporterName && <div>👤 {report.reporterName}</div>}
            <div style={{ marginTop: 4 }}>
              ✅ {t("geoPopup.votes", { count: report.upvotes, defaultValue: "{{count}} upvotes" })}
            </div>
          </div>
        </div>
      </Popup>
    </Marker>
  );
}

export default function CitizenReportMarkers() {
  const reports = useDisasterStore((s) => s.citizenReports);
  const visible = useDisasterStore((s) => s.showCitizenReports);

  if (!visible) return null;

  return (
    <>
      {reports.map((r) => (
        <CitizenMarker key={r.id} report={r} />
      ))}
    </>
  );
}
