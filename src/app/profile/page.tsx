"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  User,
  Lock,
  CheckCircle2,
  MapPin,
  Plus,
  X,
  Building2,
  Save,
  Shield,
  LogIn,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { updateMyProfile } from "@/store/slices/authSlice";
import { calculateProfileCompletion } from "@/lib/pricing";

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const { user, initialized, loading } = useAppSelector((s) => s.auth);
  const [savedNotice, setSavedNotice] = useState(false);
  const [newLocation, setNewLocation] = useState("");

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      dob: user?.dob || "",
      gender: (user?.gender || "other") as "male" | "female" | "other",
      description: user?.description || "",
      locations: user?.locations || [],
      company: user?.company || "",
      avatar: user?.avatar || "",
    },
    validationSchema: Yup.object({
      firstName: Yup.string().required("First name is required"),
      lastName: Yup.string().required("Last name is required"),
      dob: Yup.string().required("Date of birth is required"),
    }),
    onSubmit: async (values) => {
      const res = await dispatch(
        updateMyProfile({
          firstName: values.firstName,
          lastName: values.lastName,
          dob: values.dob,
          gender: values.gender,
          description: values.description,
          locations: values.locations,
          company: values.company,
          avatar: values.avatar,
        })
      );
      if (updateMyProfile.fulfilled.match(res)) {
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2600);
      }
    },
  });

  if (!initialized) {
    return (
      <div className="min-h-screen bg-brand-navy pt-32 text-center text-slate-400">
        Loading profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-brand-navy pt-32 pb-24 px-4 flex flex-col items-center justify-center text-center space-y-4">
        <User className="w-14 h-14 text-secondary-400" />
        <h1 className="text-2xl font-display font-bold text-white">Sign in to view your profile</h1>
        <p className="text-sm text-slate-400 max-w-sm">
          Log in to track profile completion, edit details, and manage saved locations.
        </p>
        <Link
          href="/login?next=/profile"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-secondary-400 text-brand-navy font-bold text-sm"
        >
          <LogIn className="w-4 h-4" />
          Go to Login
        </Link>
      </div>
    );
  }

  const liveCompletion = calculateProfileCompletion({
    ...formik.values,
    email: user.email,
  });
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (liveCompletion / 100) * circumference;

  const addLocation = () => {
    const trimmed = newLocation.trim();
    if (!trimmed) return;
    if (!formik.values.locations.includes(trimmed)) {
      formik.setFieldValue("locations", [...formik.values.locations, trimmed]);
    }
    setNewLocation("");
  };

  const removeLocation = (loc: string) => {
    formik.setFieldValue(
      "locations",
      formik.values.locations.filter((l) => l !== loc)
    );
  };

  return (
    <div className="min-h-screen bg-brand-navy text-white pt-28 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Summary Card with Completion Ring */}
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-secondary-400/30 shadow-2xl flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
            <svg className="absolute inset-0 w-28 h-28 -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="6" />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={liveCompletion >= 80 ? "#34D399" : "#9ECEE1"}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="relative w-20 h-20 rounded-full overflow-hidden bg-slate-800 border border-white/15">
              {formik.values.avatar ? (
                <Image src={formik.values.avatar} alt={user.name} fill className="object-cover" />
              ) : (
                <User className="w-10 h-10 text-secondary-300 m-auto mt-4" />
              )}
            </div>
            <span className="absolute -bottom-1 px-2 py-0.5 rounded-full bg-brand-navy border border-secondary-400/50 text-[11px] font-mono font-bold text-secondary-300">
              {liveCompletion}%
            </span>
          </div>

          <div className="text-center sm:text-left space-y-1 flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white">
                {formik.values.firstName} {formik.values.lastName}
              </h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  user.role === "admin"
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                    : "bg-secondary-400/20 text-secondary-300 border border-secondary-400/40"
                }`}
              >
                {user.role}
              </span>
            </div>
            <p className="text-sm text-slate-400">{user.email}</p>
            <p className="text-xs text-slate-300 pt-1">
              Complete your profile fields to reach 100% readiness for faster expedition &amp; order processing.
            </p>
          </div>

          {user.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold shrink-0"
            >
              <Shield className="w-4 h-4" />
              Admin Console
            </Link>
          )}
        </div>

        {/* Formik Edit Profile Form */}
        <form
          onSubmit={formik.handleSubmit}
          className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-white/10 shadow-xl space-y-6"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="text-lg font-display font-bold text-white">Edit Personal Profile</h2>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> Profile updated!
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">First Name</label>
              <input
                type="text"
                name="firstName"
                value={formik.values.firstName}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-secondary-400/50"
              />
              {formik.touched.firstName && formik.errors.firstName && (
                <p className="text-[11px] text-red-400 mt-1">{formik.errors.firstName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Last Name</label>
              <input
                type="text"
                name="lastName"
                value={formik.values.lastName}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-secondary-400/50"
              />
              {formik.touched.lastName && formik.errors.lastName && (
                <p className="text-[11px] text-red-400 mt-1">{formik.errors.lastName}</p>
              )}
            </div>
          </div>

          {/* Email strictly NOT editable */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 mb-1">
              <Lock className="w-3.5 h-3.5" />
              Email Address (Not Editable)
            </label>
            <input
              type="email"
              value={user.email}
              disabled
              readOnly
              className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-slate-400 cursor-not-allowed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Date of Birth</label>
              <input
                type="date"
                name="dob"
                value={formik.values.dob}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-secondary-400/50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Gender</label>
              <select
                name="gender"
                value={formik.values.gender}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-secondary-400/50"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 mb-1">
              <Building2 className="w-3.5 h-3.5 text-secondary-400" />
              Company / Organization (Optional)
            </label>
            <input
              type="text"
              name="company"
              value={formik.values.company}
              onChange={formik.handleChange}
              placeholder="e.g. Alpine Rescue Collective"
              className="w-full bg-slate-950 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-secondary-400/50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Profile Bio / Description</label>
            <textarea
              rows={3}
              name="description"
              value={formik.values.description}
              onChange={formik.handleChange}
              placeholder="Describe your climbing, rescue, marine, or rigging background..."
              className="w-full bg-slate-950 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-secondary-400/50"
            />
          </div>

          {/* Multiple Locations */}
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-secondary-400" />
              Locations (multiple supported)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addLocation();
                  }
                }}
                placeholder="Add city or basecamp (e.g. Boulder, CO)"
                className="flex-1 bg-slate-950 border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-secondary-400/50"
              />
              <button
                type="button"
                onClick={addLocation}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-secondary-300"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {formik.values.locations.map((loc) => (
                <span
                  key={loc}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-500/20 border border-primary-500/30 text-xs text-secondary-200"
                >
                  {loc}
                  <button
                    type="button"
                    onClick={() => removeLocation(loc)}
                    className="hover:text-red-300"
                    aria-label={`Remove ${loc}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Avatar Image URL</label>
            <input
              type="text"
              name="avatar"
              value={formik.values.avatar}
              onChange={formik.handleChange}
              placeholder="https://..."
              className="w-full bg-slate-950 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-secondary-400/50"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-secondary-400 text-brand-navy font-extrabold text-sm shadow-lg hover:opacity-95 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {loading ? "Saving..." : "Save Profile Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
