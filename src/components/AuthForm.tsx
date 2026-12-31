"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useFormik } from "formik";
import * as Yup from "yup";
import { ShieldCheck, Mail, Lock, User, LogIn, UserPlus, AlertCircle, Sparkles } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { loginUser, registerUser, clearAuthError } from "@/store/slices/authSlice";

interface AuthFormProps {
  redirectTo?: string;
  isModal?: boolean;
  onSuccess?: () => void;
}

export default function AuthForm({ redirectTo, isModal = false, onSuccess }: AuthFormProps) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { loading, error } = useAppSelector((s) => s.auth);
  const [mode, setMode] = useState<"login" | "register">("login");

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      dob: "1996-01-01",
      gender: "other" as "male" | "female" | "other",
    },
    validationSchema: Yup.object({
      firstName: mode === "register" ? Yup.string().required("First name is required") : Yup.string(),
      email: Yup.string().email("Invalid email address").required("Email is required"),
      password: Yup.string().min(6, "Minimum 6 characters").required("Password is required"),
    }),
    onSubmit: async (values) => {
      if (mode === "login") {
        const res = await dispatch(
          loginUser({ email: values.email, password: values.password })
        );
        if (loginUser.fulfilled.match(res)) {
          if (onSuccess) onSuccess();
          else if (redirectTo) router.push(redirectTo);
          else if (isModal) router.back();
          else router.push(res.payload.role === "admin" ? "/admin" : "/");
        }
      } else {
        const res = await dispatch(
          registerUser({
            firstName: values.firstName,
            lastName: values.lastName,
            email: values.email,
            password: values.password,
            dob: values.dob,
            gender: values.gender,
          })
        );
        if (registerUser.fulfilled.match(res)) {
          if (onSuccess) onSuccess();
          else if (redirectTo) router.push(redirectTo);
          else if (isModal) router.back();
          else router.push("/");
        }
      }
    },
  });

  const fillDemo = (email: string, password: string) => {
    setMode("login");
    dispatch(clearAuthError());
    formik.setFieldValue("email", email);
    formik.setFieldValue("password", password);
  };

  return (
    <div className="p-6 sm:p-8 text-white space-y-6">
      <div className="flex items-center gap-2 p-1 rounded-2xl bg-slate-950 border border-white/10">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            dispatch(clearAuthError());
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
            mode === "login"
              ? "bg-secondary-400 text-brand-navy shadow-md"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <LogIn className="w-4 h-4" />
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            dispatch(clearAuthError());
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
            mode === "register"
              ? "bg-secondary-400 text-brand-navy shadow-md"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <UserPlus className="w-4 h-4" />
          Create Account
        </button>
      </div>

      {/* Quick Demo Fill */}
      <div className="p-3.5 rounded-2xl bg-primary-500/15 border border-primary-500/30 space-y-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-secondary-300">
          <Sparkles className="w-3.5 h-3.5" />
          Demo Credentials (click to autofill)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => fillDemo("admin@codeanchor.com", "Admin@123")}
            className="text-left px-3 py-2 rounded-xl bg-slate-950/70 hover:bg-slate-950 border border-white/10 text-[11px] transition-colors"
          >
            <div className="font-bold text-secondary-300">Admin Account</div>
            <div className="text-slate-400 font-mono truncate">admin@codeanchor.com</div>
          </button>
          <button
            type="button"
            onClick={() => fillDemo("elena@codeanchor.com", "User@123")}
            className="text-left px-3 py-2 rounded-xl bg-slate-950/70 hover:bg-slate-950 border border-white/10 text-[11px] transition-colors"
          >
            <div className="font-bold text-emerald-300">Customer Account</div>
            <div className="text-slate-400 font-mono truncate">elena@codeanchor.com</div>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={formik.handleSubmit} className="space-y-4">
        {mode === "register" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">First Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  name="firstName"
                  value={formik.values.firstName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Alex"
                  className="w-full bg-slate-950 border border-white/15 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-secondary-400/50"
                />
              </div>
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
                placeholder="Rivera"
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-secondary-400/50"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              name="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="you@example.com"
              className="w-full bg-slate-950 border border-white/15 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-secondary-400/50"
            />
          </div>
          {formik.touched.email && formik.errors.email && (
            <p className="text-[11px] text-red-400 mt-1">{formik.errors.email}</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              name="password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="••••••"
              className="w-full bg-slate-950 border border-white/15 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-secondary-400/50"
            />
          </div>
          {formik.touched.password && formik.errors.password && (
            <p className="text-[11px] text-red-400 mt-1">{formik.errors.password}</p>
          )}
        </div>

        {mode === "register" && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Date of Birth</label>
              <input
                type="date"
                name="dob"
                value={formik.values.dob}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-secondary-400/50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Gender</label>
              <select
                name="gender"
                value={formik.values.gender}
                onChange={formik.handleChange}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-secondary-400/50"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-primary-500 to-secondary-400 text-brand-navy font-extrabold text-sm shadow-lg hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-50"
        >
          {loading
            ? "Authenticating..."
            : mode === "login"
            ? "Sign In to CodeAnchor"
            : "Create Account & Continue"}
        </button>
      </form>

      <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 pt-1">
        <ShieldCheck className="w-3.5 h-3.5 text-secondary-400" />
        <span>Secured via HttpOnly JWT Cookie &amp; Middleware Auth</span>
      </div>
    </div>
  );
}
