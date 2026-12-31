"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Gauge,
  Ruler,
  ShieldCheck,
  ShoppingCart,
  Zap,
  CheckCircle2,
  ArrowLeft,
  Award,
  Loader2,
  Edit3,
  RefreshCw,
  Shield,
} from "lucide-react";
import { ItemStatus, RopeProduct } from "@/types";
import { calculateRopePrice, getColorHex } from "@/lib/pricing";
import { formatCurrency } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { addToCart, setCartDrawerOpen } from "@/store/slices/cartSlice";
import { updateRopeThunk } from "@/store/slices/ropesSlice";
import RopeFormModal from "@/components/admin/RopeFormModal";

interface RopeDetailViewProps {
  id: string;
  initialRope?: RopeProduct | null;
  isModal?: boolean;
}

export default function RopeDetailView({
  id,
  initialRope = null,
  isModal = false,
}: RopeDetailViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const storeRope = useAppSelector((s) => s.ropes.items.find((r) => r.id === id));

  const [rope, setRope] = useState<RopeProduct | null>(initialRope || storeRope || null);
  const [loading, setLoading] = useState(!rope);
  const [gauge, setGauge] = useState<number>(10.2);
  const [length, setLength] = useState<number>(60);
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [toast, setToast] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/ropes/${id}`);
        if (!res.ok) {
          if (active) setLoading(false);
          return;
        }
        const data = await res.json();
        if (active && data.item) {
          setRope(data.item);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    if (!initialRope) load();
    return () => {
      active = false;
    };
  }, [id, initialRope]);

  useEffect(() => {
    if (!rope) return;
    const qLength = Number(searchParams.get("length"));
    const qGauge = Number(searchParams.get("gauge"));
    setGauge(!Number.isNaN(qGauge) && qGauge > 0 ? qGauge : rope.gauge);
    setLength(!Number.isNaN(qLength) && qLength >= 10 ? qLength : rope.baseLength);
    setSelectedColor(rope.colors[0] || "Arctic Blue");
  }, [rope, searchParams]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-secondary-300 gap-2">
        <Loader2 className="w-6 h-6 animate-spin" />
        <span className="text-sm">Loading rope specifications...</span>
      </div>
    );
  }

  if (!rope) {
    return (
      <div className="text-center py-20 px-6 space-y-4">
        <h2 className="text-2xl font-bold text-white">Rope Not Found</h2>
        <Link href="/ropes" className="inline-flex items-center gap-2 text-secondary-400 underline">
          <ArrowLeft className="w-4 h-4" /> Return to Ropes
        </Link>
      </div>
    );
  }

  const gaugeChoices = Array.from(
    new Set([...(rope.availableGauges || []), rope.gauge, gauge].sort((a, b) => a - b))
  );

  const pricing = calculateRopePrice({
    baseMrp: rope.mrpPrice,
    baseOffer: rope.offerPrice,
    baseLength: rope.baseLength,
    baseGauge: rope.gauge,
    length,
    gauge,
  });

  const handleAddToCart = () => {
    dispatch(
      addToCart({
        itemType: "rope",
        id: rope.id,
        name: rope.name,
        image: rope.image,
        color: selectedColor || rope.colors[0] || "Arctic Blue",
        gauge,
        length,
        mrpPrice: pricing.mrpPrice,
        offerPrice: pricing.offerPrice,
      })
    );
    setToast(`Added ${length}m × ${gauge}mm (${selectedColor}) to cart!`);
    setTimeout(() => setToast(null), 2600);
  };

  const handleBuyNow = () => {
    if (!user) {
      // Redirect to intercepting login route per spec!
      router.push(`/login?next=${encodeURIComponent(`/ropes/${rope.id}?length=${length}&gauge=${gauge}`)}`);
      return;
    }
    handleAddToCart();
    dispatch(setCartDrawerOpen(true));
  };

  const handleStatusChange = async (status: ItemStatus) => {
    const res = await dispatch(updateRopeThunk({ id: rope.id, patch: { status } }));
    if (updateRopeThunk.fulfilled.match(res)) {
      setRope(res.payload);
      setToast(`Status updated to ${status}.`);
      setTimeout(() => setToast(null), 2400);
    }
  };

  return (
    <div className={`${isModal ? "p-6" : "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-24"} text-white space-y-8`}>
      {!isModal && (
        <Link
          href="/ropes"
          className="inline-flex items-center gap-2 text-xs font-semibold text-secondary-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Ropes
        </Link>
      )}

      {/* Admin Quick Permissions Toolbar */}
      {isAdmin && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/35 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <Shield className="w-4 h-4" />
            <span>Admin Permissions • Status:</span>
            <span className="px-2 py-0.5 rounded-full bg-black/40 uppercase font-mono text-[10px]">
              {rope.status}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-brand-navy font-extrabold text-xs"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit Rope
            </button>
            <div className="flex items-center gap-1">
              <RefreshCw className="w-3.5 h-3.5 text-slate-400 mr-0.5" />
              {(["active", "upcoming", "archive"] as ItemStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleStatusChange(st)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold capitalize border transition-colors ${
                    rope.status === st
                      ? "bg-primary-500 text-white border-primary-300"
                      : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* 1. Product Image */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden border border-white/15 shadow-2xl">
            <Image src={rope.image} alt={rope.name} fill className="object-cover" />
            <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-brand-navy/90 border border-secondary-400/40 text-xs font-mono font-bold text-secondary-300">
              {rope.category} • Grade {rope.quality}
            </div>
            <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-emerald-500 text-slate-950 text-xs font-black">
              {pricing.discountPercent}% OFF
            </div>
            <div
              className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-xs"
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-white/50"
                style={{ backgroundColor: getColorHex(selectedColor) }}
              />
              <span>{selectedColor}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-slate-400">Breaking MBS</div>
              <div className="font-bold text-white mt-0.5 truncate">{rope.breakingStrength.split("(")[0]}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-slate-400">Unit Weight</div>
              <div className="font-bold text-white mt-0.5">{rope.weight}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-slate-400">Elongation</div>
              <div className="font-bold text-white mt-0.5 truncate">{rope.elongation.split(" ")[0]}</div>
            </div>
          </div>
        </div>

        {/* Details & Live Configurator */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-secondary-300 font-semibold">
              <Award className="w-4 h-4" />
              <span>Quality Grade {rope.quality} • {rope.certifications[0]}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white leading-tight">
              {rope.name}
            </h1>
            {/* 2. Description */}
            <p className="text-sm text-slate-300 leading-relaxed">{rope.description}</p>
          </div>

          {/* 6. Live Varying Price */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-secondary-400/35 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-display font-black text-secondary-400">
                  {formatCurrency(pricing.offerPrice)}
                </span>
                <span className="text-base text-slate-500 line-through">
                  {formatCurrency(pricing.mrpPrice)}
                </span>
              </div>
              <div className="text-xs text-emerald-400 font-semibold mt-0.5">
                Discount Savings: {formatCurrency(pricing.discountPrice)} ({pricing.discountPercent}% off) •{" "}
                <span className="text-slate-300 font-mono">{formatCurrency(pricing.perMeterOffer)}/m</span>
              </div>
            </div>
            <div className="text-right text-xs text-slate-400 font-mono">
              <div>Config: {length}m × {gauge.toFixed(1)}mm</div>
              <div className="text-secondary-300">Ultrasonic Fused Seal</div>
            </div>
          </div>

          {/* 3. Gauge (updatable) */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-slate-200">
              <span className="flex items-center gap-1.5">
                <Gauge className="w-4 h-4 text-secondary-400" />
                Select Gauge Diameter (updates price)
              </span>
              <span className="font-mono text-secondary-300">{gauge.toFixed(1)} mm Ø</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {gaugeChoices.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGauge(g)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all border ${
                    Math.abs(gauge - g) < 0.01
                      ? "bg-secondary-400 text-brand-navy border-secondary-300 shadow-md"
                      : "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10"
                  }`}
                >
                  {g.toFixed(1)} mm
                </button>
              ))}
            </div>
          </div>

          {/* 4. Length (updatable) */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-slate-200">
              <span className="flex items-center gap-1.5">
                <Ruler className="w-4 h-4 text-secondary-400" />
                Custom Rope Length (updates price)
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={10}
                  max={300}
                  value={length}
                  onChange={(e) => setLength(Math.min(300, Math.max(10, Number(e.target.value) || 10)))}
                  className="w-20 bg-slate-950 border border-white/15 rounded-lg px-2 py-1 text-right font-mono text-xs text-secondary-300"
                />
                <span className="text-slate-400">m</span>
              </div>
            </div>
            <input
              type="range"
              min={10}
              max={200}
              step={5}
              value={Math.min(200, length)}
              onChange={(e) => setLength(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-secondary-400"
            />
            <div className="flex flex-wrap gap-1.5">
              {[30, 50, 60, 70, 100, 150].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setLength(preset)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors ${
                    length === preset
                      ? "bg-primary-500 text-white font-bold"
                      : "bg-white/5 text-slate-400 hover:bg-white/10"
                  }`}
                >
                  {preset}m
                </button>
              ))}
            </div>
          </div>

          {/* 5. Color (chosen) */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-200">
              Choose Sheath Color: <span className="text-secondary-300 ml-1">{selectedColor}</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {rope.colors.map((c) => {
                const active = selectedColor === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                      active
                        ? "bg-white/15 border-secondary-400 text-white shadow-md scale-[1.02]"
                        : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-white/40"
                      style={{ backgroundColor: getColorHex(c) }}
                    />
                    <span>{c}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {toast && (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{toast}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-bold bg-white/10 hover:bg-white/15 border border-white/20 text-white transition-all"
            >
              <ShoppingCart className="w-4 h-4 text-secondary-400" />
              <span>Add to Cart</span>
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-extrabold bg-gradient-to-r from-primary-500 to-secondary-400 text-brand-navy shadow-lg hover:opacity-95 active:scale-[0.99] transition-all"
            >
              <Zap className="w-4 h-4" />
              <span>{user ? "Buy Now" : "Buy Now (Login Required)"}</span>
            </button>
          </div>

          {/* Certifications */}
          <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2">
            {rope.certifications.map((cert) => (
              <span
                key={cert}
                className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-300"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-secondary-400" />
                {cert}
              </span>
            ))}
          </div>
        </div>
      </div>

      {isAdmin && (
        <RopeFormModal
          open={editOpen}
          initial={rope}
          onClose={() => setEditOpen(false)}
          onSubmit={async (values) => {
            const res = await dispatch(updateRopeThunk({ id: rope.id, patch: values }));
            if (updateRopeThunk.fulfilled.match(res)) {
              setRope(res.payload);
              setToast(`Saved changes to "${res.payload.name}".`);
              setTimeout(() => setToast(null), 2600);
            }
          }}
        />
      )}
    </div>
  );
}
