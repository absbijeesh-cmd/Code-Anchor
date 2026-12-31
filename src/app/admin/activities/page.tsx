"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Plus, MoreVertical, Edit3, Eye, RefreshCw } from "lucide-react";
import { ACTIVITY_CATEGORIES, ActivityProduct, ItemStatus, ROPE_COLORS } from "@/types";
import { elasticMatchScore, getColorHex } from "@/lib/pricing";
import { formatCurrency } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/store";
import {
  createActivityThunk,
  fetchActivities,
  updateActivityThunk,
} from "@/store/slices/activitiesSlice";
import ActivityFormModal from "@/components/admin/ActivityFormModal";

export default function AdminActivitiesPage() {
  const dispatch = useAppDispatch();
  const { items } = useAppSelector((s) => s.activities);

  const [activeTab, setActiveTab] = useState<ItemStatus>("active");
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [color, setColor] = useState("All");
  const [maxPrice, setMaxPrice] = useState(650);
  const [sortBy, setSortBy] = useState<"name" | "price-asc" | "price-desc">("name");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ActivityProduct | null>(null);

  useEffect(() => {
    dispatch(fetchActivities("all"));
  }, [dispatch]);

  const counts = useMemo(() => ({
    active: items.filter((i) => i.status === "active").length,
    archive: items.filter((i) => i.status === "archive").length,
    upcoming: items.filter((i) => i.status === "upcoming").length,
  }), [items]);

  const filtered = useMemo(() => {
    return items
      .filter((a) => a.status === activeTab)
      .filter((a) => {
        const s = elasticMatchScore(searchQuery, [
          a.title,
          a.shortDescription,
          a.category,
          ...a.colors,
          ...a.areas,
        ]);
        if (s <= 0) return false;
        if (category !== "All" && a.category !== category) return false;
        if (color !== "All" && !a.colors.includes(color)) return false;
        if (a.offerPrice > maxPrice) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.offerPrice - b.offerPrice;
        if (sortBy === "price-desc") return b.offerPrice - a.offerPrice;
        return a.title.localeCompare(b.title);
      });
  }, [items, activeTab, searchQuery, category, color, maxPrice, sortBy]);

  return (
    <div className="min-h-screen bg-brand-navy text-white pt-28 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-amber-300 uppercase tracking-widest mb-1">
              Admin Console
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-extrabold">Manage Activities</h1>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-secondary-400 hover:bg-secondary-300 text-brand-navy font-extrabold text-xs shadow-lg"
          >
            <Plus className="w-4 h-4" /> Create Activity (Formik)
          </button>
        </div>

        <div className="flex items-center gap-2 border-b border-white/10 pb-3">
          {(["active", "archive", "upcoming"] as ItemStatus[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize flex items-center gap-2 ${
                activeTab === tab
                  ? "bg-secondary-400 text-brand-navy"
                  : "bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              <span>{tab}</span>
              <span className="px-1.5 py-0.5 rounded-full bg-black/20 text-[10px] font-mono">
                {counts[tab]}
              </span>
            </button>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-white/10 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Elastic search activities..."
                className="w-full bg-slate-950 border border-white/15 rounded-xl pl-10 pr-3 py-2.5 text-sm text-white"
              />
            </div>
            <div className="md:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white"
              >
                <option value="name">Sort: Letter (A–Z)</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white"
              >
                <option value="All">All Categories</option>
                {ACTIVITY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2 flex flex-col justify-center bg-slate-950 border border-white/15 rounded-xl px-3 py-1.5">
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>Max Price</span>
                <span className="text-secondary-300 font-mono">{formatCurrency(maxPrice)}</span>
              </div>
              <input
                type="range"
                min={100}
                max={650}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full h-1.5 accent-secondary-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
            <span className="text-xs text-slate-400">Color:</span>
            <button
              onClick={() => setColor("All")}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                color === "All" ? "bg-secondary-400 text-brand-navy" : "bg-white/5 text-slate-300"
              }`}
            >
              All
            </button>
            {ROPE_COLORS.map((c) => (
              <button
                key={c.name}
                title={c.name}
                onClick={() => setColor(c.name)}
                className={`w-5 h-5 rounded-full border-2 shrink-0 ${
                  color === c.name ? "border-secondary-400 scale-110" : "border-white/30"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.length === 0 ? (
            <div className="col-span-full py-16 text-center text-slate-400 bg-slate-900/50 rounded-3xl border border-white/10">
              No {activeTab} activities match your filters.
            </div>
          ) : (
            filtered.map((act) => (
              <div
                key={act.id}
                className="relative rounded-3xl bg-slate-900/90 border border-white/10 p-5 flex flex-col justify-between shadow-xl"
              >
                <div>
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden mb-4 border border-white/10">
                    <Image src={act.image} alt={act.title} fill className="object-cover" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-brand-navy/90 text-secondary-300 text-[11px] font-bold">
                      {act.category}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-display font-bold leading-snug">{act.title}</h3>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setOpenMenuId(openMenuId === act.id ? null : act.id)}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300"
                        aria-label="Activity actions"
                      >
                        <MoreVertical className="w-5 h-5" />
                      </button>

                      {openMenuId === act.id && (
                        <div className="absolute right-0 mt-1 w-44 rounded-2xl bg-slate-950 border border-secondary-400/30 shadow-2xl py-1.5 z-30 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(act);
                              setFormOpen(true);
                              setOpenMenuId(null);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/10 text-slate-200"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-secondary-400" /> Edit
                          </button>
                          <Link
                            href={`/admin/activities/${act.id}`}
                            onClick={() => setOpenMenuId(null)}
                            className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/10 text-slate-200"
                          >
                            <Eye className="w-3.5 h-3.5 text-secondary-400" /> View Detail
                          </Link>
                          <div className="border-t border-white/10 my-1 pt-1 px-3 text-[10px] text-slate-500 uppercase font-mono">
                            Change Status
                          </div>
                          {(["active", "upcoming", "archive"] as ItemStatus[]).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => {
                                dispatch(updateActivityThunk({ id: act.id, patch: { status: st } }));
                                setOpenMenuId(null);
                              }}
                              className={`w-full flex items-center gap-2 px-3 py-1.5 hover:bg-white/10 capitalize ${
                                act.status === st ? "text-secondary-300 font-bold" : "text-slate-300"
                              }`}
                            >
                              <RefreshCw className="w-3 h-3" /> {st}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 mt-1.5 line-clamp-2">{act.shortDescription}</p>
                  <div className="flex items-center gap-1.5 mt-3">
                    {act.colors.map((c) => (
                      <span
                        key={c}
                        className="w-3.5 h-3.5 rounded-full border border-white/40"
                        style={{ backgroundColor: getColorHex(c) }}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-black text-secondary-400">{formatCurrency(act.offerPrice)}</span>
                      <span className="text-xs text-slate-500 line-through">{formatCurrency(act.mrpPrice)}</span>
                    </div>
                    <div className="text-[11px] text-emerald-400 font-semibold">
                      Discount: {formatCurrency(act.discountPrice)} ({act.discountPercent}%)
                    </div>
                  </div>
                  <Link
                    href={`/admin/activities/${act.id}`}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <ActivityFormModal
        open={formOpen}
        initial={editing}
        onClose={() => setFormOpen(false)}
        onSubmit={async (values) => {
          if (editing) {
            await dispatch(updateActivityThunk({ id: editing.id, patch: values }));
          } else {
            await dispatch(createActivityThunk(values));
          }
        }}
      />
    </div>
  );
}
