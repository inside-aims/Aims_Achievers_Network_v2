import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

// Share card used by WhatsApp, X, LinkedIn and the rest when the site link is posted
export const alt = `${site.name}: awards voting, nominations and tickets in Ghana`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0B1A33",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="72" height="72" viewBox="0 0 64 64">
            <rect width="64" height="64" rx="16" fill="#14315F" />
            <rect x=".75" y=".75" width="62.5" height="62.5" rx="15.25" fill="none" stroke="#FFFFFF" strokeOpacity=".22" strokeWidth="1.5" />
            <path d="M13 30 32 11l19 19z" fill="#F3CD2F" stroke="#F3CD2F" strokeWidth="3" strokeLinejoin="round" />
            <rect x="13" y="28" width="38" height="24" rx="3.5" fill="#FFFFFF" />
            <path d="M14.5 30.5 32 43l17.5-12.5" fill="none" stroke="#14315F" strokeOpacity=".35" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="32" cy="43" r="5.2" fill="#F3CD2F" stroke="#14315F" strokeWidth="1.8" />
          </svg>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 34, fontWeight: 800 }}>Aims Achievers</div>
            <div style={{ fontSize: 16, letterSpacing: 8, color: "#F3CD2F" }}>NETWORK</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, lineHeight: 1.02, letterSpacing: -2, display: "flex", flexWrap: "wrap" }}>
            From nomination to&nbsp;<span style={{ color: "#F3CD2F" }}>the final envelope.</span>
          </div>
          <div style={{ marginTop: 28, fontSize: 28, color: "#C9D4E6" }}>
            Nominations, paid voting on web and USSD, and QR tickets for awards nights in Ghana.
          </div>
        </div>

        <div style={{ display: "flex", gap: 14, fontSize: 22, color: "#0B1A33" }}>
          {["Mobile Money and card", "USSD for any phone", "QR tickets"].map((t) => (
            <div key={t} style={{ background: "#F3CD2F", borderRadius: 999, padding: "10px 22px" }}>
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
