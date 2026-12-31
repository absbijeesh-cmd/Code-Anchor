"use client";

import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { X, Save, Plus, Lock } from "lucide-react";
import { Gender, UserAccount, UserRole, UserStatus } from "@/types";

interface UserFormModalProps {
  open: boolean;
  initial?: UserAccount | null;
  onClose: () => void;
  onSubmit: (values: {
    firstName: string;
    lastName: string;
    email?: string;
    dob: string;
    gender: Gender;
    description: string;
    locations: string[];
    company: string;
    role: UserRole;
    status: UserStatus;
    avatar: string;
  }) => Promise<void>;
}

export default function UserFormModal({
  open,
  initial,
  onClose,
  onSubmit,
}: UserFormModalProps) {
  const isEdit = Boolean(initial);
  const [locInput, setLocInput] = useState("");

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      firstName: initial?.firstName || "",
      lastName: initial?.lastName || "",
      email: initial?.email || "",
      dob: initial?.dob || "1996-01-01",
      gender: (initial?.gender || "male") as Gender,
      description: initial?.description || "",
      locations: initial?.locations || [],
      company: initial?.company || "",
      role: (initial?.role || "user") as UserRole,
      status: (initial?.status || "active") as UserStatus,
      avatar:
        initial?.avatar ||
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80",
    },
    validationSchema: Yup.object({
      firstName: Yup.string().required("First name is required"),
      lastName: Yup.string().required("Last name is required"),
      email: isEdit ? Yup.string() : Yup.string().email("Invalid email").required("Email is required"),
      dob: Yup.string().required("Date of birth is required"),
    }),
    onSubmit: async (values, helpers) => {
      await onSubmit(values);
      helpers.setSubmitting(false);
      onClose();
    },
  });

  if (!open) return null;

  const addLocation = () => {
    const t = locInput.trim();
    if (!t) return;
    if (!formik.values.locations.includes(t)) {
      formik.setFieldValue("locations", [...formik.values.locations, t]);
    }
    setLocInput("");
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-brand-navy/85 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] bg-slate-900 border border-secondary-400/35 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-brand-navy border-b border-white/10 flex items-center justify-between">
          <h2 className="text-lg font-display font-bold">
            {isEdit ? "Edit User (Formik)" : "Create User (Formik)"}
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">First Name</label>
              <input
                name="firstName"
                value={formik.values.firstName}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Last Name</label>
              <input
                name="lastName"
                value={formik.values.lastName}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1 font-semibold text-slate-300 mb-1">
              {isEdit && <Lock className="w-3.5 h-3.5 text-slate-400" />}
              Email ID {isEdit && "(Not Editable)"}
            </label>
            <input
              name="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              disabled={isEdit}
              className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Date of Birth</label>
              <input
                type="date"
                name="dob"
                value={formik.values.dob}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Gender</label>
              <select
                name="gender"
                value={formik.values.gender}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Role</label>
              <select
                name="role"
                value={formik.values.role}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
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
                <option value="blocked">Blocked</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Company (Optional)</label>
            <input
              name="company"
              value={formik.values.company}
              onChange={formik.handleChange}
              className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Description</label>
            <textarea
              rows={2}
              name="description"
              value={formik.values.description}
              onChange={formik.handleChange}
              className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-semibold text-slate-300">Locations (multiple)</label>
            <div className="flex gap-2">
              <input
                value={locInput}
                onChange={(e) => setLocInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addLocation();
                  }
                }}
                placeholder="Add location"
                className="flex-1 bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-sm text-white"
              />
              <button
                type="button"
                onClick={addLocation}
                className="px-3 py-2 rounded-xl bg-white/10 text-secondary-300 font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {formik.values.locations.map((loc) => (
                <span key={loc} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-500/20 text-secondary-200">
                  {loc}
                  <button
                    type="button"
                    onClick={() =>
                      formik.setFieldValue(
                        "locations",
                        formik.values.locations.filter((l) => l !== loc)
                      )
                    }
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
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
              {isEdit ? "Save User" : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
