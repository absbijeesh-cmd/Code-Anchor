"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Compass, ArrowRight, Gauge, CheckCircle2, ChevronRight, Sparkles, Plus, Edit3 } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/store";
import {
  createActivityThunk,
  fetchActivities,
  updateActivityThunk,
} from "@/store/slices/activitiesSlice";
import { seedActivities } from "@/lib/seedData";
import { ActivityProduct } from "@/types";
import { formatCurrency } from "@/lib/utils";
import ActivityFormModal from "@/components/admin/ActivityFormModal";

export default function ActivitiesSection() {
  const dispatch = useAppDispatch();
  const { items: storeActivities } = useAppSelector((s) => s.activities);
  const { user } = useAppSelector((s) => s.auth);
  const isAdmin = user?.role === "admin";
  const [activeIndex, setActiveIndex] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<ActivityProduct | null>(null);

  useEffect(() => {
    if (storeActivities.length === 0) {
      dispatch(fetchActivities("active"));
    }
  }, [dispatch, storeActivities.length]);

  const list = (storeActivities.length > 0 ? storeActivities : seedActivities).filter(
    (a) => a.status === "active"
  );
  const activeActivity = list[activeIndex] || list[0];

  if (!activeActivity) return null;

  return (
    <section className="relative py-24 bg-brand-navy text-white overflow-hidden border-t border-white/10">
      <div className="absolute top-1/3 right-10 w-96 h-96 bg-secondary-400/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-primary-500/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-primary-500/20 text-secondary-300 border border-primary-500/30">
              <Compass className="w-3.5 h-3.5 text-secondary-400" />
              <span>Section 3: Real-World Applications</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold text-white tracking-tight">
              ROPE ACTIVITIES IN{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary-300 to-primary-300">
                EXTREME ENVIRONMENTS
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Select or click any activity card to jump directly into the Activity List route and customize
              length, area, and rope color.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setEditingActivity(null);
                  setFormOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-brand-navy text-xs font-extrabold shadow-md transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Activity
              </button>
            )}
            <Link
              href="/activities"
              className="inline-flex items-center gap-2 text-sm font-semibold text-secondary-400 hover:text-white transition-colors group shrink-0"
            >
              <span>Explore All Activities</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <Link
            href={`/activities/${activeActivity.id}`}
            className="lg:col-span-7 flex flex-col justify-between rounded-3xl bg-slate-900/90 border border-white/10 hover:border-secondary-400/50 p-4 sm:p-6 shadow-2xl relative overflow-hidden backdrop-blur-md transition-colors group"
          >
            <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-2xl overflow-hidden mb-6 border border-white/10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeActivity.id}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                  className="relative w-full h-full"
                >
                  <Image
                    src={activeActivity.image}
                    alt={activeActivity.title}
                    fill
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                  <div className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-brand-navy/90 text-secondary-300 text-xs font-bold border border-secondary-400/30 flex items-center gap-1.5 shadow-lg">
                    <Sparkles className="w-3.5 h-3.5 text-secondary-400" />
                    <span>{activeActivity.badge}</span>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-brand-navy/85 border border-white/15 backdrop-blur-md">
                    <div className="flex items-center gap-2">
                      <Gauge className="w-4 h-4 text-secondary-400" />
                      <span className="text-xs text-slate-300">
                        Gauge: <strong className="text-white font-mono">{activeActivity.recommendedGauge}</strong>
                      </span>
                    </div>
                    <span className="text-xs font-bold text-secondary-300">
                      {formatCurrency(activeActivity.offerPrice)}{" "}
                      <span className="text-slate-500 line-through font-normal">
                        {formatCurrency(activeActivity.mrpPrice)}
                      </span>
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs uppercase tracking-wider font-semibold text-secondary-400">
                  {activeActivity.category} Discipline
                </span>
                <div className="flex items-center gap-2">
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setEditingActivity(activeActivity);
                        setFormOpen(true);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-brand-navy text-[10px] font-black shadow"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                  )}
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/10 text-slate-300">
                    {activeActivity.difficulty}
                  </span>
                </div>
              </div>
              <h3 className="text-2xl sm:text-3xl font-display font-bold text-white group-hover:text-secondary-300 transition-colors">
                {activeActivity.title}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">{activeActivity.shortDescription}</p>
              <div className="flex flex-wrap gap-2">
                {activeActivity.essentialGear.slice(0, 4).map((gear) => (
                  <span
                    key={gear}
                    className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-200"
                  >
                    <CheckCircle2 className="w-3 h-3 text-secondary-400" />
                    {gear}
                  </span>
                ))}
              </div>
            </div>
          </Link>

          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-2">
                Click Activity Card to Preview or Open:
              </div>

              {list.slice(0, 5).map((act, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`w-full text-left p-4 rounded-2xl transition-all duration-300 flex items-center gap-4 border ${
                      isSelected
                        ? "bg-primary-500/20 border-secondary-400/60 shadow-lg shadow-primary-500/20 translate-x-1"
                        : "bg-slate-900/60 border-white/10 hover:bg-white/5 hover:border-white/20"
                    }`}
                  >
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-white/10">
                      <Image src={act.image} alt={act.title} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-secondary-300 uppercase">
                          {act.category}
                        </span>
                        <span className="text-[11px] font-bold text-emerald-400">
                          {formatCurrency(act.offerPrice)}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold truncate mt-0.5 text-white">{act.title}</h4>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {act.recommendedGauge}
                      </p>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? "text-secondary-400 translate-x-1" : "text-slate-500"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-primary-500/20 to-secondary-400/20 border border-secondary-400/30 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-white">Full Activity Catalog</div>
                <div className="text-[11px] text-slate-300">Search, filter by color/price &amp; customize</div>
              </div>
              <Link
                href="/activities"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-secondary-400 hover:bg-secondary-300 text-brand-navy shadow-md transition-all shrink-0"
              >
                Open Tab
              </Link>
            </div>
          </div>
        </div>
      </div>
      {isAdmin && (
        <ActivityFormModal
          open={formOpen}
          initial={editingActivity}
          onClose={() => setFormOpen(false)}
          onSubmit={async (values) => {
            if (editingActivity) {
              await dispatch(updateActivityThunk({ id: editingActivity.id, patch: values }));
            } else {
              await dispatch(createActivityThunk(values));
            }
          }}
        />
      )}
    </section>
  );
}
