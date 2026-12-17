import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0B0B0A",
          color: "#EDE8DC",
          padding: "56px",
          fontFamily: "monospace",
          border: "2px solid #3D3A33",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#FFB000" }}>
          <span>KUSHAL.SHARMA // CONTROL_ROOM</span>
          <span>EXEC: OK (9/9)</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: 72, fontWeight: 700, letterSpacing: "-0.02em" }}>
            Kushal Sharma
          </div>
          <div style={{ fontSize: 28, color: "#9A9488" }}>
            Backend + AI Engineer · Final-year CSE · Greater Noida
          </div>
          <div style={{ fontSize: 32, color: "#EDE8DC", marginTop: "8px" }}>
            &ldquo;Ships agents and backends that survive real users.&rdquo;
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "28px",
            fontSize: 22,
            borderTop: "1px solid #2A2823",
            paddingTop: "24px",
            color: "#FFB000",
          }}
        >
          <span>3 Hackathon Wins</span>
          <span>·</span>
          <span>1st / 700+ Hack O&apos;Clock</span>
          <span>·</span>
          <span>100+ Concurrent on NERV</span>
          <span>·</span>
          <span>5,000+ Students Served</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
