"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calculator, Gauge, ShieldCheck, ArrowRight, Ruler, Tag } from "lucide-react";
import { calculateRopePrice } from "@/lib/pricing";
import { formatCurrency } from "@/lib/utils";

const GAUGE_PRESETS = [
  { gauge: 8.0, label: "8.0 mm", mbsKn: 18.2, baseMrp: 120, baseOffer: 89, baseLength: 30, id: "prusik-80-cord", name: "8.0 mm CoreLock Prusik & Haul Cord" },
  { gauge: 9.0, label: "9.0 mm", mbsKn: 23.5, baseMrp: 210, baseOffer: 165, baseLength: 65, id: "hydroshield-90-canyon", name: "9.0 mm HydroShield Floating Canyoneering Rope" },
  { gauge: 9.8, label: "9.8 mm", mbsKn: 26.8, baseMrp: 279, baseOffer: 219, baseLength: 70, id: "apex-98-dynamic", name: "9.8 mm Apex Dry Dynamic Climbing Rope" },
  { gauge: 10.2, label: "10.2 mm", mbsKn: 32.4, baseMrp: 249, baseOffer: 189, baseLength: 60, id: "flagship-102-static", name: "10.2 mm Static Nylon Adventure Rope" },
  { gauge: 11.5, label: "11.5 mm", mbsKn: 44.2, baseMrp: 390, baseOffer: 310, baseLength: 60, id: "techrescue-115-tactical", name: "11.5 mm TechRescue Heat-Resistant Rope" },
  { gauge: 12.0, label: "12.0 mm", mbsKn: 41.0, baseMrp: 315, baseOffer: 245, baseLength: 50, id: "oceangrip-120-marine", name: "12.0 mm OceanGrip Double Braid Marine Line" },
  { gauge: 14.0, label: "14.0 mm", mbsKn: 49.0, baseMrp: 345, baseOffer: 279, baseLength: 45, id: "arbortitan-140-arborist", name: "14.0 mm ArborTitan 16-Strand Bull Rope" },
];

export default function GaugeCalculatorSection() {
  const [activityType, setActivityType] = useState<"rescue" | "climb" | "canyon" | "arborist" | "marine">("rescue");
  const [loadKg, setLoadKg] = useState<number>(180);
  const [safetyFactor, setSafetyFactor] = useState<number>(10);
  const [customGauge, setCustomGauge] = useState<number>(10.2);
  const [customLength, setCustomLength] = useState<number>(60);

  const requiredKn = Number(((loadKg * 9.81 * safetyFactor) / 1000).toFixed(1));

  // Pick closest preset to customGauge
  const selectedPreset =
    GAUGE_PRESETS.reduce((prev, curr) =>
      Math.abs(curr.gauge - customGauge) < Math.abs(prev.gauge - customGauge) ? curr : prev
    ) || GAUGE_PRESETS[3];

  const pricing = calculateRopePrice({
    baseMrp: selectedPreset.baseMrp,
    baseOffer: selectedPreset.baseOffer,
    baseLength: selectedPreset.baseLength,
    baseGauge: selectedPreset.gauge,
    length: customLength,
    gauge: customGauge,
  });

  // Dynamic MBS scaling for custom gauge
  const estimatedMbsKn = Number(
    (selectedPreset.mbsKn * Math.pow(customGauge / selectedPreset.gauge, 1.45)).toFixed(1)
  );
  const meetsSafety = estimatedMbsKn >= requiredKn;

  return (
    <section
      id="section-calculator"
      className="relative py-24 bg-gradient-to-b from-brand-navy via-slate-950 to-brand-navy text-white overflow-hidden border-t border-white/10"
    >
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-primary-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-secondary-400/15 text-secondary-300 border border-secondary-400/30">
            <Calculator className="w-3.5 h-3.5 text-secondary-400" />
            <span>Section 4: Rope Gauge, MBS &amp; Custom Price Calculator</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold text-white">
            CALCULATE GAUGE, <span className="text-secondary-400">MBS &amp; PRICE</span>
          </h2>

          <p className="text-sm sm:text-base text-slate-300">
            Configure your custom rope length, diameter gauge, payload, and safety factor to compute required
            minimum breaking strength (MBS) and live custom-cut pricing.
          </p>
        </div>

        {/* Interactive Calculator Card */}
        <div className="max-w-5xl mx-auto rounded-3xl bg-slate-900/90 border border-secondary-400/30 p-6 sm:p-10 shadow-2xl backdrop-blur-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Input Controls */}
            <div className="lg:col-span-7 space-y-6">
              {/* Discipline */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2 font-bold">
                  1. Operational Discipline
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { id: "rescue", label: "Rescue", defaultGauge: 10.2 },
                    { id: "climb", label: "Climbing", defaultGauge: 9.8 },
                    { id: "canyon", label: "Canyon", defaultGauge: 9.0 },
                    { id: "arborist", label: "Arborist", defaultGauge: 14.0 },
                    { id: "marine", label: "Marine", defaultGauge: 12.0 },
                  ].map((act) => (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => {
                        setActivityType(act.id as typeof activityType);
                        setCustomGauge(act.defaultGauge);
                      }}
                      className={`px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-center ${
                        activityType === act.id
                          ? "bg-secondary-400 text-brand-navy font-bold shadow-md"
                          : "bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10"
                      }`}
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Gauge Selector */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-1.5">
                    <Gauge className="w-3.5 h-3.5 text-secondary-400" />
                    2. Custom Rope Gauge
                  </label>
                  <span className="font-mono text-sm font-black text-secondary-300">
                    {customGauge.toFixed(1)} mm Ø
                  </span>
                </div>
                <input
                  type="range"
                  min="8.0"
                  max="14.0"
                  step="0.1"
                  value={customGauge}
                  onChange={(e) => setCustomGauge(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-secondary-400"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {GAUGE_PRESETS.map((g) => (
                    <button
                      key={g.gauge}
                      type="button"
                      onClick={() => setCustomGauge(g.gauge)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all ${
                        Math.abs(customGauge - g.gauge) < 0.05
                          ? "bg-primary-500 text-white font-bold"
                          : "bg-white/5 text-slate-400 hover:bg-white/10"
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Length Selector */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-1.5">
                    <Ruler className="w-3.5 h-3.5 text-secondary-400" />
                    3. Custom Rope Length
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={10}
                      max={300}
                      value={customLength}
                      onChange={(e) =>
                        setCustomLength(Math.min(300, Math.max(10, Number(e.target.value) || 10)))
                      }
                      className="w-20 bg-slate-950 border border-white/15 rounded-lg px-2 py-1 text-right font-mono text-sm font-bold text-secondary-300 focus:outline-none focus:ring-1 focus:ring-secondary-400"
                    />
                    <span className="text-xs text-slate-400">meters</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="10"
                  max="200"
                  step="5"
                  value={Math.min(200, customLength)}
                  onChange={(e) => setCustomLength(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-secondary-400"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                  <span>10 m (Short Pitch)</span>
                  <span>60 m (Standard Coil)</span>
                  <span>200 m (Expedition Spool)</span>
                </div>
              </div>

              {/* Payload Slider */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
                    4. Expected Payload Load
                  </label>
                  <span className="font-mono text-sm font-black text-secondary-300">
                    {loadKg} kg ({(loadKg * 2.20462).toFixed(0)} lbs)
                  </span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="600"
                  step="10"
                  value={loadKg}
                  onChange={(e) => setLoadKg(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary-400"
                />
              </div>

              {/* Safety Factor */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
                    5. Safety Factor
                  </label>
                  <span className="font-mono text-sm font-black text-secondary-300">
                    {safetyFactor} : 1 Ratio
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { factor: 5, label: "5:1 Standard" },
                    { factor: 7, label: "7:1 Arborist" },
                    { factor: 10, label: "10:1 NFPA" },
                    { factor: 15, label: "15:1 Extreme" },
                  ].map((item) => (
                    <button
                      key={item.factor}
                      type="button"
                      onClick={() => setSafetyFactor(item.factor)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all ${
                        safetyFactor === item.factor
                          ? "bg-primary-500 text-white border border-primary-300 shadow-md font-bold"
                          : "bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Recommendation & Corresponding Price */}
            <div className="lg:col-span-5 flex flex-col justify-between p-6 rounded-2xl bg-gradient-to-br from-brand-navy to-slate-950 border border-secondary-400/40 shadow-xl space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Required vs. Rated MBS</span>
                  <span
                    className={`font-mono font-bold px-2 py-0.5 rounded-full text-[10px] ${
                      meetsSafety
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                    }`}
                  >
                    {meetsSafety ? "SAFE RATING" : "INCREASE GAUGE"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[10px] text-slate-400 block">Required MBS</span>
                    <span className="text-2xl font-display font-black text-white">
                      {requiredKn} <span className="text-xs text-secondary-400">kN</span>
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[10px] text-slate-400 block">
                      {customGauge.toFixed(1)}mm Est. MBS
                    </span>
                    <span
                      className={`text-2xl font-display font-black ${
                        meetsSafety ? "text-emerald-400" : "text-amber-400"
                      }`}
                    >
                      {estimatedMbsKn} <span className="text-xs">kN</span>
                    </span>
                  </div>
                </div>

                {/* Live Custom Price Display */}
                <div className="p-4 rounded-2xl bg-primary-500/15 border border-secondary-400/35 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-secondary-300 font-semibold flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5" />
                      Custom Cut Price ({customLength}m × {customGauge.toFixed(1)}mm)
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono font-bold text-[10px]">
                      Save {pricing.discountPercent}%
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-3xl font-display font-black text-white">
                      {formatCurrency(pricing.offerPrice)}
                    </span>
                    <span className="text-sm text-slate-400 line-through">
                      {formatCurrency(pricing.mrpPrice)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span>Discount: -{formatCurrency(pricing.discountPrice)}</span>
                    <span className="font-mono text-secondary-300">
                      {formatCurrency(pricing.perMeterOffer)} / meter
                    </span>
                  </div>
                </div>

                <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                  <div className="text-[10px] uppercase tracking-wider font-mono text-secondary-300">
                    Closest Matched Rope
                  </div>
                  <div className="text-xs font-bold text-white mt-0.5">{selectedPreset.name}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {((requiredKn * 224.809)).toFixed(0)} lbf minimum required tenacity at {safetyFactor}:1 factor.
                  </div>
                </div>
              </div>

              <Link
                href={`/ropes/${selectedPreset.id}?length=${customLength}&gauge=${customGauge.toFixed(1)}`}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold bg-secondary-400 hover:bg-secondary-300 text-brand-navy shadow-md transition-all active:scale-95"
              >
                <span>Configure &amp; Buy {customLength}m Rope</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Certifications */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            { title: "UIAA 101 / 107", sub: "International Mountaineering" },
            { title: "CE EN 1891 Type A", sub: "European Low-Stretch Static" },
            { title: "NFPA 1983 (G & T)", sub: "Life Safety Rescue Rope" },
            { title: "ISO 9001:2015", sub: "Continuous Batch Testing" },
          ].map((b) => (
            <div key={b.title} className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <ShieldCheck className="w-6 h-6 text-secondary-400 mx-auto mb-2" />
              <div className="text-sm font-bold text-white">{b.title}</div>
              <div className="text-xs text-slate-400">{b.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
