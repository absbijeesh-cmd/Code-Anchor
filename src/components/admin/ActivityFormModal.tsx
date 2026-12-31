"use client";

import React from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { X, Save } from "lucide-react";
import {
  ACTIVITY_AREAS,
  ACTIVITY_CATEGORIES,
  ActivityProduct,
  ItemStatus,
  ROPE_COLORS,
} from "@/types";
import { getColorHex } from "@/lib/pricing";

interface ActivityFormModalProps {
  open: boolean;
  initial?: ActivityProduct | null;
  onClose: () => void;
  onSubmit: (values: Partial<ActivityProduct>) => Promise<void>;
}

export default function ActivityFormModal({
  open,
  initial,
  onClose,
  onSubmit,
}: ActivityFormModalProps) {
  const isEdit = Boolean(initial);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      title: initial?.title || "",
      category: initial?.category || ("Mountaineering" as ActivityProduct["category"]),
      difficulty: initial?.difficulty || ("Intermediate" as ActivityProduct["difficulty"]),
      defaultGauge: initial?.defaultGauge ?? 10.2,
      baseLength: initial?.baseLength ?? 60,
      mrpPrice: initial?.mrpPrice ?? 320,
      offerPrice: initial?.offerPrice ?? 249,
      status: (initial?.status || "active") as ItemStatus,
      areas: initial?.areas || ["Outdoor Crag / Cliff"],
      colors: initial?.colors || ["Arctic Blue", "Rescue Orange"],
      badge: initial?.badge || "Featured",
      shortDescription: initial?.shortDescription || "",
      description: initial?.description || "",
      image:
        initial?.image ||
        "https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=1200&q=80",
    },
    validationSchema: Yup.object({
      title: Yup.string().required("Activity title is required"),
      mrpPrice: Yup.number().min(1).required(),
      offerPrice: Yup.number().min(1).max(Yup.ref("mrpPrice"), "Offer cannot exceed MRP").required(),
      shortDescription: Yup.string().required("Short description is required"),
    }),
    onSubmit: async (values, helpers) => {
      await onSubmit({
        ...values,
        recommendedGauge: `${values.defaultGauge.toFixed(1)} mm`,
      });
      helpers.setSubmitting(false);
      onClose();
    },
  });

  if (!open) return null;

  const toggleItem = (field: "colors" | "areas", value: string) => {
    const arr = formik.values[field];
    const exists = arr.includes(value);
    if (exists && arr.length === 1) return;
    formik.setFieldValue(field, exists ? arr.filter((i) => i !== value) : [...arr, value]);
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-brand-navy/85 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] bg-slate-900 border border-secondary-400/35 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-brand-navy border-b border-white/10 flex items-center justify-between">
          <h2 className="text-lg font-display font-bold">
            {isEdit ? "Edit Activity (Formik)" : "Create New Activity (Formik)"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={formik.handleSubmit} className="overflow-y-auto p-6 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-300 mb-1">Activity Title</label>
              <input
                name="title"
                value={formik.values.title}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              />
              {formik.touched.title && formik.errors.title && (
                <p className="text-red-400 mt-1">{formik.errors.title}</p>
              )}
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Category</label>
              <select
                name="category"
                value={formik.values.category}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              >
                {ACTIVITY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Status</label>
              <select
                name="status"
                value={formik.values.status}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              >
                <option value="active">Active</option>
                <option value="upcoming">Upcoming</option>
                <option value="archive">Archive</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">MRP Price ($)</label>
              <input
                type="number"
                name="mrpPrice"
                value={formik.values.mrpPrice}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Offer Price ($)</label>
              <input
                type="number"
                name="offerPrice"
                value={formik.values.offerPrice}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Default Gauge (mm)</label>
              <input
                type="number"
                step="0.1"
                name="defaultGauge"
                value={formik.values.defaultGauge}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Base Length (m)</label>
              <input
                type="number"
                name="baseLength"
                value={formik.values.baseLength}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1.5">Operational Areas</label>
            <div className="flex flex-wrap gap-2">
              {ACTIVITY_AREAS.map((a) => {
                const active = formik.values.areas.includes(a.label);
                return (
                  <button
                    key={a.label}
                    type="button"
                    onClick={() => toggleItem("areas", a.label)}
                    className={`px-2.5 py-1.5 rounded-xl border ${
                      active
                        ? "bg-secondary-400 text-brand-navy border-secondary-300 font-bold"
                        : "bg-white/5 border-white/10 text-slate-300"
                    }`}
                  >
                    {a.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1.5">Colors</label>
            <div className="flex flex-wrap gap-2">
              {ROPE_COLORS.map((c) => {
                const active = formik.values.colors.includes(c.name);
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => toggleItem("colors", c.name)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border ${
                      active
                        ? "bg-white/15 border-secondary-400 text-white"
                        : "bg-white/5 border-white/10 text-slate-400"
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full"
                      style={{ backgroundColor: getColorHex(c.name) }}
                    />
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Short Description</label>
            <input
              name="shortDescription"
              value={formik.values.shortDescription}
              onChange={formik.handleChange}
              className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Full Description</label>
            <textarea
              rows={3}
              name="description"
              value={formik.values.description}
              onChange={formik.handleChange}
              className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Image URL</label>
            <input
              name="image"
              value={formik.values.image}
              onChange={formik.handleChange}
              className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={formik.isSubmitting}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-secondary-400 hover:bg-secondary-300 text-brand-navy font-extrabold"
            >
              <Save className="w-4 h-4" />
              {isEdit ? "Save Activity" : "Create Activity"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
