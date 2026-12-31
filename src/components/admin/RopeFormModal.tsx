"use client";

import React from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { X, Save } from "lucide-react";
import {
  ItemStatus,
  QualityGrade,
  ROPE_CATEGORIES,
  ROPE_COLORS,
  RopeProduct,
} from "@/types";
import { getColorHex } from "@/lib/pricing";

interface RopeFormModalProps {
  open: boolean;
  initial?: RopeProduct | null;
  onClose: () => void;
  onSubmit: (values: Partial<RopeProduct>) => Promise<void>;
}

export default function RopeFormModal({
  open,
  initial,
  onClose,
  onSubmit,
}: RopeFormModalProps) {
  const isEdit = Boolean(initial);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: initial?.name || "",
      category: initial?.category || ("Static" as RopeProduct["category"]),
      gauge: initial?.gauge ?? 10.2,
      baseLength: initial?.baseLength ?? 60,
      mrpPrice: initial?.mrpPrice ?? 240,
      offerPrice: initial?.offerPrice ?? 189,
      quality: (initial?.quality || "A") as QualityGrade,
      status: (initial?.status || "active") as ItemStatus,
      colors: initial?.colors || ["Arctic Blue", "Rescue Orange"],
      shortDescription: initial?.shortDescription || "",
      description: initial?.description || "",
      breakingStrength: initial?.breakingStrength || "32.4 kN (7,280 lbf)",
      material: initial?.material || "100% High-Tenacity Polyamide 6.6 Kernmantle",
      weight: initial?.weight || "68 g/m",
      image:
        initial?.image ||
        "https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=1200&q=80",
    },
    validationSchema: Yup.object({
      name: Yup.string().required("Rope name is required"),
      gauge: Yup.number().min(4).max(30).required("Gauge is required"),
      baseLength: Yup.number().min(5).max(300).required("Base length is required"),
      mrpPrice: Yup.number().min(1).required("MRP price is required"),
      offerPrice: Yup.number()
        .min(1)
        .max(Yup.ref("mrpPrice"), "Offer price cannot exceed MRP")
        .required("Offer price is required"),
      shortDescription: Yup.string().required("Short description is required"),
    }),
    onSubmit: async (values, helpers) => {
      await onSubmit({
        ...values,
        availableGauges: Array.from(
          new Set([
            ...(initial?.availableGauges || []),
            Math.max(6, Number((values.gauge - 0.5).toFixed(1))),
            values.gauge,
            Number((values.gauge + 0.8).toFixed(1)),
          ])
        ).sort((a, b) => a - b),
      });
      helpers.setSubmitting(false);
      onClose();
    },
  });

  if (!open) return null;

  const toggleColor = (colorName: string) => {
    const exists = formik.values.colors.includes(colorName);
    if (exists && formik.values.colors.length === 1) return;
    formik.setFieldValue(
      "colors",
      exists
        ? formik.values.colors.filter((c) => c !== colorName)
        : [...formik.values.colors, colorName]
    );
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
            {isEdit ? "Edit Rope (Formik)" : "Create New Rope (Formik)"}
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
              <label className="block font-semibold text-slate-300 mb-1">Rope Name</label>
              <input
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              />
              {formik.touched.name && formik.errors.name && (
                <p className="text-red-400 mt-1">{formik.errors.name}</p>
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
                {ROPE_CATEGORIES.map((c) => (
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
              <label className="block font-semibold text-slate-300 mb-1">Gauge (mm)</label>
              <input
                type="number"
                step="0.1"
                name="gauge"
                value={formik.values.gauge}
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
              {formik.touched.offerPrice && formik.errors.offerPrice && (
                <p className="text-red-400 mt-1">{formik.errors.offerPrice}</p>
              )}
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Quality Grade</label>
              <select
                name="quality"
                value={formik.values.quality}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              >
                <option value="A">Grade A (Flagship)</option>
                <option value="B">Grade B (Standard Pro)</option>
                <option value="C">Grade C (Utility)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Breaking Strength</label>
              <input
                name="breakingStrength"
                value={formik.values.breakingStrength}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1.5">Available Colors</label>
            <div className="flex flex-wrap gap-2">
              {ROPE_COLORS.map((c) => {
                const active = formik.values.colors.includes(c.name);
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => toggleColor(c.name)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border transition-all ${
                      active
                        ? "bg-white/15 border-secondary-400 text-white"
                        : "bg-white/5 border-white/10 text-slate-400"
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/40"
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
            {formik.touched.shortDescription && formik.errors.shortDescription && (
              <p className="text-red-400 mt-1">{formik.errors.shortDescription}</p>
            )}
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
              {isEdit ? "Save Rope" : "Create Rope"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
