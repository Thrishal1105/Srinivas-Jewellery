import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const BrandLogoReveal: React.FC<{ locale: "en" | "te" }> = ({ locale }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 90 },
  });

  const opacity = interpolate(frame, [0, 25], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#141210",
        color: "#FAF7F0",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "serif",
        padding: 48,
      }}
    >
      <div
        style={{
          border: "2px solid rgba(197, 160, 89, 0.45)",
          borderRadius: 24,
          padding: "56px 72px",
          textAlign: "center",
          transform: `scale(${scale})`,
          opacity,
        }}
      >
        <p style={{ color: "#C5A059", fontSize: 18, letterSpacing: 4, textTransform: "uppercase" }}>
          {locale === "te" ? "వనపర్తి సంప్రదాయ ఆభరణాలు" : "Wanaparthy Heritage Fine Jewellery"}
        </p>
        <h1 style={{ fontSize: 56, margin: "16px 0 8px", color: "#FFFFFF" }}>
          {locale === "te" ? "శ్రీనివాస జువెల్లరీ & వర్క్స్" : "Srinivas Jewellery & Works"}
        </h1>
        <p style={{ fontSize: 22, color: "rgba(250, 247, 240, 0.8)" }}>
          {locale === "te"
            ? "BIS హాల్‌మార్క్ 22K (916) బంగారం • వెండి • ప్లాటినం"
            : "BIS Hallmark 22K (916) Gold • Silver • Platinum • Custom Craft"}
        </p>
      </div>
    </AbsoluteFill>
  );
};
