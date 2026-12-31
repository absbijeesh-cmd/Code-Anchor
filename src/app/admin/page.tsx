import React from "react";
import HeroScrollySection from "@/components/HeroScrollySection";
import RopeTypesSection from "@/components/RopeTypesSection";
import ActivitiesSection from "@/components/ActivitiesSection";
import GaugeCalculatorSection from "@/components/GaugeCalculatorSection";

export default function AdminHomePage() {
  return (
    <div className="relative w-full">
      {/* Mirrors the 5 Home Sessions per Project CodeAnchor Admin Page spec */}
      <HeroScrollySection />
      <RopeTypesSection />
      <ActivitiesSection />
      <GaugeCalculatorSection />
    </div>
  );
}
