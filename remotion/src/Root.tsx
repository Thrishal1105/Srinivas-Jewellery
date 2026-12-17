import React from "react";
import { Composition } from "remotion";
import { BrandLogoReveal } from "./compositions/BrandLogoReveal";
import { BridalGoldShowcase } from "./compositions/BridalGoldShowcase";
import { PlatinumShowcase } from "./compositions/PlatinumShowcase";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="BrandLogoReveal"
        component={BrandLogoReveal}
        durationInFrames={150}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{
          locale: "en" as "en" | "te",
        }}
      />
      <Composition
        id="BridalGoldShowcase"
        component={BridalGoldShowcase}
        durationInFrames={180}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="PlatinumShowcase"
        component={PlatinumShowcase}
        durationInFrames={180}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};
