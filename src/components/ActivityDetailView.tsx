"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Ruler,
  Gauge,
  ShoppingCart,
  Zap,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
  Loader2,
  Edit3,
  RefreshCw,
  Shield,
} from "lucide-react";
import { ACTIVITY_AREAS, ActivityProduct, ItemStatus } from "@/types";
import { calculateActivityPrice, getColorHex } from "@/lib/pricing";
import { formatCurrency } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { addToCart, setCartDrawerOpen } from "@/store/slices/cartSlice";
import { updateActivityThunk } from "@/store/slices/activitiesSlice";
import ActivityFormModal from "@/components/admin/ActivityFormModal";

interface ActivityDetailViewProps {
  id: string;
  initialActivity?: ActivityProduct | null;
  isModal?: boolean;
}

export default function ActivityDetailView({
  id,
  initialActivity = null,
  isModal = false,
}: ActivityDetailViewProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const storeAct = useAppSelector((s) => s.activities.items.find((a) => a.id === id));

  const [activity, setActivity] = useState<ActivityProduct | null>(initialActivity || storeAct || null);
  const [loading, setLoading] = useState(!activity);
  const [area, setArea] = useState<string>("");
  const [length, setLength] = useState<number>(60);
  const [gauge, setGauge] = useState<number>(10.2);
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [toast, setToast] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/activities/${id}`);
        if (!res.ok) {
          if (active) setLoading(false);
          return;
        }
        const data = await res.json();
        if (active && data.item) setActivity(data.item);
      } finally {
        if (active) setLoading(false);
      }
    };
    if (!initialActivity) load();
    return () => {
      active = false;
    };
  }, [id, initialActivity]);

  useEffect(() => {
    if (!activity) return;
    setArea(activity.areas[0] || ACTIVITY_AREAS[1].label);
    setLength(activity.baseLength || 60);
    setGauge(activity.defaultGauge || 10.2);
    setSelectedColor(activity.colors[0] || "Arctic Blue");
  }, [activity]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-secondary-300 gap-2">
        <Loader2 className="w-6 h-6 animate-spin" />
        <span className="text-sm">Loading activity details...</span>
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="text-center py-20 px-6 space-y-4">
        <h2 className="text-2xl font-bold text-white">Activity Not Found</h2>
        <Link href="/activities" className="inline-flex items-center gap-2 text-secondary-400 underline">
          <ArrowLeft className="w-4 h-4" /> Return to Activities
        </Link>
      </div>
    );
  }

  const areaOptions = Array.from(
    new Set([...activity.areas, ...ACTIVITY_AREAS.map((a) => a.label)])
  );

  const pricing = calculateActivityPrice({
    baseMrp: activity.mrpPrice,
    baseOffer: activity.offerPrice,
    baseLength: activity.baseLength,
    baseGauge: activity.defaultGauge,
    length,
    gauge,
    area,
  });

  const handleAddToCart = () => {
    dispatch(
      addToCart({
        itemType: "activity",
        id: activity.id,
        name: activity.title,
        image: activity.image,
        color: selectedColor || activity.colors[0] || "Arctic Blue",
        gauge,
        length,
        area,
        mrpPrice: pricing.mrpPrice,
        offerPrice: pricing.offerPrice,
      })
    );
    setToast(`Added ${activity.title} (${area}, ${length}m) to cart!`);
    setTimeout(() => setToast(null), 2600);
  };

  const handleBuyNow = () => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/activities/${activity.id}`)}`);
      return;
    }
    handleAddToCart();
    dispatch(setCartDrawerOpen(true));
  };

  const handleStatusChange = async (status: ItemStatus) => {
    const res = await dispatch(updateActivityThunk({ id: activity.id, patch: { status } }));
    if (updateActivityThunk.fulfilled.match(res)) {
      setActivity(res.payload);
      setToast(`Status updated to ${status}.`);
      setTimeout(() => setToast(null), 2400);
    }
  };

  return (
    <div className={`${isModal ? "p-6" : "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-24"} text-white space-y-8`}>
      {!isModal && (
        <Link
          href="/activities"
          className="inline-flex items-center gap-2 text-xs font-semibold text-secondary-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Activities
        </Link>
      )}

      {/* Admin Quick Permissions Toolbar */}
      {isAdmin && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/35 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <Shield className="w-4 h-4" />
            <span>Admin Permissions • Status:</span>
            <span className="px-2 py-0.5 rounded-full bg-black/40 uppercase font-mono text-[10px]">
              {activity.status}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-brand-navy font-extrabold text-xs"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit Activity
            </button>
            <div className="flex items-center gap-1">
              <RefreshCw className="w-3.5 h-3.5 text-slate-400 mr-0.5" />
              {(["active", "upcoming", "archive"] as ItemStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleStatusChange(st)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold capitalize border transition-colors ${
                    activity.status === st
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
            <Image src={activity.image} alt={activity.title} fill className="object-cover" />
            <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-brand-navy/90 border border-secondary-400/40 text-xs font-bold text-secondary-300">
              {activity.badge}
            </div>
            <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-emerald-500 text-slate-950 text-xs font-black">
              {pricing.discountPercent}% OFF
            </div>
            <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-xs">
              <span
                className="w-3.5 h-3.5 rounded-full border border-white/50"
                style={{ backgroundColor: getColorHex(selectedColor) }}
              />
              <span>{selectedColor}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs">
            <div className="font-bold text-secondary-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Safety Factor: {activity.safetyFactor}
            </div>
            <div className="text-slate-300">Recommended System: {activity.recommendedType}</div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {activity.essentialGear.map((g) => (
                <span key={g} className="px-2 py-0.5 rounded bg-white/10 text-[10px] text-slate-200">
                  {g}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Configurator */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-secondary-300">
              {activity.category} • {activity.difficulty}
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white leading-tight">
              {activity.title}
            </h1>
            {/* 2. Description */}
            <p className="text-sm text-slate-300 leading-relaxed">{activity.description}</p>
          </div>

          {/* 6. Live Price varying by length, gauge, area */}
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
                Discount Savings: {formatCurrency(pricing.discountPrice)} ({pricing.discountPercent}% off)
              </div>
            </div>
            <div className="text-right text-[11px] font-mono text-slate-400">
              <div>{length}m • {gauge.toFixed(1)}mm</div>
              <div className="text-secondary-300">{area}</div>
            </div>
          </div>

          {/* 3. Area (updatable) */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
              <MapPin className="w-4 h-4 text-secondary-400" />
              Operational Area (updates price)
            </label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full bg-slate-950 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-secondary-400/50"
            >
              {areaOptions.map((a) => (
                <option key={a} value={a} className="bg-slate-900">
                  {a}
                </option>
              ))}
            </select>
          </div>

          {/* Gauge (also varies price) */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-200">
              <span className="flex items-center gap-1.5">
                <Gauge className="w-4 h-4 text-secondary-400" />
                Rope Gauge (updates price)
              </span>
              <span className="font-mono text-secondary-300">{gauge.toFixed(1)} mm</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {activity.availableGauges.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGauge(g)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold border transition-all ${
                    Math.abs(gauge - g) < 0.01
                      ? "bg-secondary-400 text-brand-navy border-secondary-300"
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
              <span className="font-mono text-secondary-300">{length} meters</span>
            </div>
            <input
              type="range"
              min={20}
              max={150}
              step={5}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-secondary-400"
            />
          </div>

          {/* 5. Color (chosen) */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-200">
              Chosen Rope Color: <span className="text-secondary-300 ml-1">{selectedColor}</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {activity.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedColor(c)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                    selectedColor === c
                      ? "bg-white/15 border-secondary-400 text-white"
                      : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-white/40"
                    style={{ backgroundColor: getColorHex(c) }}
                  />
                  <span>{c}</span>
                </button>
              ))}
            </div>
          </div>

          {toast && (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{toast}</span>
            </div>
          )}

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
        </div>
      </div>

      {isAdmin && (
        <ActivityFormModal
          open={editOpen}
          initial={activity}
          onClose={() => setEditOpen(false)}
          onSubmit={async (values) => {
            const res = await dispatch(updateActivityThunk({ id: activity.id, patch: values }));
            if (updateActivityThunk.fulfilled.match(res)) {
              setActivity(res.payload);
              setToast(`Saved changes to "${res.payload.title}".`);
              setTimeout(() => setToast(null), 2600);
            }
          }}
        />
      )}
    </div>
  );
}
