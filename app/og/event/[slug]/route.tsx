import { ImageResponse } from "next/og";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { eventPrices, eventStatus, eventWhereWhen } from "@/lib/event-share";
import { site } from "@/lib/site";

// The card WhatsApp, X, LinkedIn and others show when an event link is shared.
// Served at /og/event/<slug> (a route of its own, because /events/<slug>/<anything> is the category page).
const size = { width: 1200, height: 630 };

// Loads the banner as a data URL; only JPEG and PNG render reliably here, anything else is skipped
async function loadBanner(url: string): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(url, { headers: { Accept: "image/jpeg,image/png" } });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/image\/(jpeg|png)/.test(type)) return null;
    const bytes = Buffer.from(await res.arrayBuffer());
    return `data:${type.split(";")[0]};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

function Mark() {
  return (
    <svg width="44" height="44" viewBox="0 0 64 64">
      <rect width="64" height="64" rx="16" fill="#14315F" />
      <rect x=".75" y=".75" width="62.5" height="62.5" rx="15.25" fill="none" stroke="#FFFFFF" strokeOpacity=".22" strokeWidth="1.5" />
      <path d="M13 30 32 11l19 19z" fill="#F3CD2F" stroke="#F3CD2F" strokeWidth="3" strokeLinejoin="round" />
      <rect x="13" y="28" width="38" height="24" rx="3.5" fill="#FFFFFF" />
      <path d="M14.5 30.5 32 43l17.5-12.5" fill="none" stroke="#14315F" strokeOpacity=".35" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="43" r="5.2" fill="#F3CD2F" stroke="#14315F" strokeWidth="1.8" />
    </svg>
  );
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await fetchQuery(api.share.eventPreview, { slug }).catch(() => null);
  const banner = event ? await loadBanner(event.image) : null;

  const title = event?.title ?? "Event";
  const status = event ? eventStatus(event) : "";
  const whereWhen = event ? eventWhereWhen(event) : "";
  // The card font has no cedi sign, so prices use the GHS code here
  const prices = event ? eventPrices(event).replace(/GH₵/g, "GHS") : "";
  const live = event?.status === "live";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0B1A33", color: "#FFFFFF", fontFamily: "sans-serif", position: "relative" }}>
        {banner && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={banner} alt="" width={1200} height={630} style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, objectFit: "cover" }} />
        )}
        {/* Darkens the banner so the text always reads */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            display: "flex",
            background: banner
              ? "linear-gradient(90deg, rgba(11,26,51,0.97) 0%, rgba(11,26,51,0.9) 55%, rgba(11,26,51,0.55) 100%)"
              : "linear-gradient(135deg, #0B1A33 0%, #14315F 100%)",
          }}
        />

        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Mark />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: 24, fontWeight: 800 }}>Aims Achievers</div>
                <div style={{ fontSize: 12, letterSpacing: 6, color: "#F3CD2F" }}>NETWORK</div>
              </div>
            </div>
            {status && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, background: live ? "#F3CD2F" : "rgba(255,255,255,0.14)", color: live ? "#0B1A33" : "#FFFFFF", borderRadius: 999, padding: "10px 22px", fontSize: 22, fontWeight: 700 }}>
                {live && <div style={{ width: 10, height: 10, borderRadius: 999, background: "#0B1A33" }} />}
                {status}
              </div>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", maxWidth: 820 }}>
            <div style={{ fontSize: title.length > 40 ? 58 : 72, lineHeight: 1.04, letterSpacing: -2, fontWeight: 700 }}>{title}</div>
            {whereWhen && <div style={{ marginTop: 22, fontSize: 28, color: "#C9D4E6" }}>{whereWhen}</div>}
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 24 }}>
            <div style={{ display: "flex", color: "#F3CD2F", fontWeight: 700 }}>{prices}</div>
            <div style={{ display: "flex", color: "#C9D4E6" }}>{site.url.replace(/^https?:\/\//, "")}</div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      // Social apps cache cards; an hour keeps status and dates close to live
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400" },
    },
  );
}
