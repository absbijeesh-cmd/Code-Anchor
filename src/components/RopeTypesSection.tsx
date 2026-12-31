"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Gauge, ArrowRight, Sparkles, SlidersHorizontal, Plus, Edit3 } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { createRopeThunk, fetchRopes, updateRopeThunk } from "@/store/slices/ropesSlice";
import { seedRopes } from "@/lib/seedData";
import { RopeProduct } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { getColorHex } from "@/lib/pricing";
import RopeFormModal from "@/components/admin/RopeFormModal";

export default function RopeTypesSection() {
  const dispatch = useAppDispatch();
  const { items: storeRopes } = useAppSelector((s) => s.ropes);
  const { user } = useAppSelector((s) => s.auth);
  const isAdmin = user?.role === "admin";
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [formOpen, setFormOpen] = useState(false);
  const [editingRope, setEditingRope] = useState<RopeProduct | null>(null);

  useEffect(() => {
    if (storeRopes.length === 0) {
      dispatch(fetchRopes("active"));
    }
  }, [dispatch, storeRopes.length]);

  const activeRopes = (storeRopes.length > 0 ? storeRopes : seedRopes).filter(
    (r) => r.status === "active"
  );

  const categories = ["All", "Static", "Dynamic", "Marine", "Canyoneering", "Tactical", "Arborist"];

  const filteredRopes =
    selectedCategory === "All"
      ? activeRopes.slice(0, 6)
      : activeRopes.filter((r) => r.category === selectedCategory);

  return (
    <section
      id="section-rope-types"
      className="relative py-24 bg-gradient-to-b from-brand-navy via-slate-900 to-brand-navy text-white overflow-hidden"
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-primary-500/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-secondary-400/15 text-secondary-300 border border-secondary-400/30">
              <Sparkles className="w-3.5 h-3.5 text-secondary-400" />
              <span>Section 2: High-Performance Cordage Systems</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold text-white tracking-tight">
              ENGINEERED ROPE{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary-300 to-primary-300">
                CATEGORIES &amp; TYPES
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Click any rope card to inspect its custom length, gauge pricing, and full specifications inside the
              Ropes route.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setEditingRope(null);
                  setFormOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-brand-navy text-xs font-extrabold shadow-md transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Rope
              </button>
            )}
            <Link
              href="/ropes"
              className="inline-flex items-center gap-2 text-sm font-semibold text-secondary-400 hover:text-white transition-colors group shrink-0"
            >
              <span>Open Full Ropes Tab</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
          <span className="text-xs text-slate-400 font-medium mr-2 flex items-center gap-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filter:
          </span>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                selectedCategory === category
                  ? "bg-secondary-400 text-brand-navy shadow-md shadow-secondary-400/20 font-bold scale-105"
                  : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white border border-white/10"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
        >
          <AnimatePresence>
            {filteredRopes.map((rope, idx) => (
              <motion.div
                key={rope.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="relative"
              >
                <Link
                  href={`/ropes/${rope.id}`}
                  className="group h-full relative rounded-3xl bg-slate-900/80 border border-white/10 hover:border-secondary-400/50 p-5 shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col justify-between backdrop-blur-md overflow-hidden"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden mb-5 border border-white/10">
                      <Image
                        src={rope.image}
                        alt={rope.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                      <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-brand-navy/90 text-secondary-300 border border-secondary-400/30 text-xs font-mono font-bold flex items-center gap-1.5">
                        <Gauge className="w-3.5 h-3.5 text-secondary-400" />
                        <span>{rope.gauge} mm Ø</span>
                      </div>
                      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-emerald-500/90 text-slate-950 text-[10px] font-extrabold">
                        {rope.discountPercent}% OFF
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
                        <span className="font-mono text-secondary-300 font-bold">
                          Grade {rope.quality}
                        </span>
                        <span className="text-[11px] text-slate-200">{rope.category}</span>
                      </div>
                    </div>

                    <h3 className="text-xl font-display font-bold text-white group-hover:text-secondary-300 transition-colors">
                      {rope.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-2 mt-2">
                      {rope.shortDescription}
                    </p>

                    <div className="flex items-center gap-1.5 mt-3">
                      {rope.colors.slice(0, 4).map((c) => (
                        <span
                          key={c}
                          title={c}
                          className="w-4 h-4 rounded-full border border-white/30"
                          style={{ backgroundColor: getColorHex(c) }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 flex items-center justify-between border-t border-white/10">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-black text-secondary-400 font-display">
                          {formatCurrency(rope.offerPrice)}
                        </span>
                        <span className="text-xs text-slate-500 line-through">
                          {formatCurrency(rope.mrpPrice)}
                        </span>
                      </div>
                      <span className="text-[10px] text-emerald-400 font-semibold">
                        Save {formatCurrency(rope.discountPrice)}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-primary-500 group-hover:bg-secondary-400 group-hover:text-brand-navy text-white shadow-md transition-all">
                      <span>View Rope</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setEditingRope(rope);
                      setFormOpen(true);
                    }}
                    className="absolute top-3 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-brand-navy text-[10px] font-black shadow-lg"
                    title="Edit rope"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {isAdmin && (
        <RopeFormModal
          open={formOpen}
          initial={editingRope}
          onClose={() => setFormOpen(false)}
          onSubmit={async (values) => {
            if (editingRope) {
              await dispatch(updateRopeThunk({ id: editingRope.id, patch: values }));
            } else {
              await dispatch(createRopeThunk(values));
            }
          }}
        />
      )}
    </section>
  );
}
