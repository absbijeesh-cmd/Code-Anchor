"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Edit3, Gauge, Loader2, RefreshCw, Ruler } from "lucide-react";
import { ItemStatus, RopeProduct } from "@/types";
import { getColorHex } from "@/lib/pricing";
import { formatCurrency } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { updateRopeThunk } from "@/store/slices/ropesSlice";
import RopeFormModal from "./RopeFormModal";

export default function AdminRopeDetailView({
  id,
  isModal = false,
}: {
  id: string;
  isModal?: boolean;
}) {
  const dispatch = useAppDispatch();
  const storeItem = useAppSelector((s) => s.ropes.items.find((r) => r.id === id));
  const [rope, setRope] = useState<RopeProduct | null>(storeItem || null);
  const [loading, setLoading] = useState(!rope);
  const [editOpen, setEditOpen] = useState(false);

  const [gauge, setGauge] = useState(10.2);
  const [length, setLength] = useState(60);
  const [color, setColor] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`/api/ropes/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (active && d.item) setRope(d.item);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!rope) return;
    setGauge(rope.gauge);
    setLength(rope.baseLength);
    setColor(rope.colors[0] || "Arctic Blue");
  }, [rope]);

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-secondary-300">
        <Loader2 className="w-5 h-5 animate-spin" /> Loading rope...
      </div>
    );
  }
  if (!rope) {
    return <div className="py-16 text-center text-slate-400">Rope not found.</div>;
  }

  const handleStatusChange = async (status: ItemStatus) => {
    const res = await dispatch(updateRopeThunk({ id: rope.id, patch: { status } }));
    if (updateRopeThunk.fulfilled.match(res)) setRope(res.payload);
  };

  const handleEditSubmit = async (values: Partial<RopeProduct>) => {
    const res = await dispatch(updateRopeThunk({ id: rope.id, patch: values }));
    if (updateRopeThunk.fulfilled.match(res)) setRope(res.payload);
  };

  return (
    <div className={`${isModal ? "p-6" : "max-w-5xl mx-auto px-4 pt-28 pb-24"} text-white space-y-6`}>
      {!isModal && (
        <Link href="/admin/ropes" className="inline-flex items-center gap-2 text-xs text-secondary-300 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Back to Admin Ropes
        </Link>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-5">
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/15">
            <Image src={rope.image} alt={rope.name} fill className="object-cover" />
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-brand-navy/90 text-[11px] font-bold uppercase text-secondary-300 border border-secondary-400/40">
              {rope.status}
            </span>
          </div>
        </div>

        <div className="md:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl font-display font-bold">{rope.name}</h2>
            <span className="text-xs px-2.5 py-1 rounded-lg bg-white/10 font-mono">Grade {rope.quality}</span>
          </div>
          <p className="text-sm text-slate-300">{rope.description}</p>

          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-black text-secondary-400">{formatCurrency(rope.offerPrice)}</span>
            <span className="text-sm text-slate-500 line-through">{formatCurrency(rope.mrpPrice)}</span>
            <span className="text-xs text-emerald-400 font-semibold">-{rope.discountPercent}%</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10 space-y-1">
              <span className="text-slate-400 flex items-center gap-1"><Gauge className="w-3.5 h-3.5 text-secondary-400" /> Gauge (updatable)</span>
              <input
                type="number"
                step="0.1"
                value={gauge}
                onChange={(e) => setGauge(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/15 rounded-lg px-2 py-1 text-white font-mono"
              />
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10 space-y-1">
              <span className="text-slate-400 flex items-center gap-1"><Ruler className="w-3.5 h-3.5 text-secondary-400" /> Length m (updatable)</span>
              <input
                type="number"
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
                className="w-full bg-slate-900 border border-white/15 rounded-lg px-2 py-1 text-white font-mono"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-300">Chosen Color: {color}</div>
            <div className="flex flex-wrap gap-2">
              {rope.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs border ${
                    color === c ? "bg-white/15 border-secondary-400" : "bg-white/5 border-white/10"
                  }`}
                >
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: getColorHex(c) }} />
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* 6. Edit button & 7. Status Change button */}
          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary-400 text-brand-navy font-bold text-xs"
            >
              <Edit3 className="w-4 h-4" /> Edit Rope
            </button>

            <div className="flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
              {(["active", "upcoming", "archive"] as ItemStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleStatusChange(st)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold capitalize border transition-colors ${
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
      </div>

      <RopeFormModal
        open={editOpen}
        initial={rope}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEditSubmit}
      />
    </div>
  );
}
