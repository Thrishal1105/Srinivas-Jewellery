import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export const PlatinumShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const shift = interpolate(frame, [0, 180], [0, -18]);

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(145deg, #0D0F14 0%, #1E242E 50%, #0D0F14 100%)",
        color: "#F8FAFC",
        justifyContent: "center",
        alignItems: "center",
        padding: 64,
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ transform: `translateY(${shift}px)`, textAlign: "center" }}>
        <p style={{ color: "#CBD5E1", fontSize: 18, letterSpacing: 5, textTransform: "uppercase" }}>
          Pt950 Platinum • Diamond Edit
        </p>
        <h2 style={{ fontSize: 52, marginTop: 16, color: "#FFFFFF" }}>
          Precision Minimalist &amp; Couple Bands
        </h2>
        <p style={{ fontSize: 21, marginTop: 14, color: "rgba(248, 250, 252, 0.78)" }}>
          Srinivas Jewellery &amp; Works • Wanaparthy
        </p>
      </div>
    </AbsoluteFill>
  );
};
