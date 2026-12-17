import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export const BridalGoldShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30, 150, 180], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #141210 0%, #3A161C 60%, #141210 100%)",
        color: "#FAF7F0",
        justifyContent: "center",
        alignItems: "center",
        padding: 64,
        fontFamily: "serif",
        opacity,
      }}
    >
      <p style={{ color: "#C5A059", fontSize: 20, letterSpacing: 5, textTransform: "uppercase" }}>
        Srinivas Jewellery &amp; Works • Bridal Heirloom Edit
      </p>
      <h2 style={{ fontSize: 54, marginTop: 18, color: "#FFFFFF", textAlign: "center" }}>
        Handcrafted 22K (916) Gold Bridal Jewellery
      </h2>
      <p style={{ fontSize: 22, marginTop: 16, color: "rgba(250, 247, 240, 0.82)" }}>
        Temple Haram • Kemp Bridal Chokers • Custom Wedding Sets
      </p>
    </AbsoluteFill>
  );
};
