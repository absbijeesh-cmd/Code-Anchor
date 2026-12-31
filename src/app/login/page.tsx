import React, { Suspense } from "react";
import AuthForm from "@/components/AuthForm";
import LoginRedirectWrapper from "@/components/LoginRedirectWrapper";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-brand-navy flex items-center justify-center px-4 pt-28 pb-16">
      <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-secondary-400/30 shadow-2xl overflow-hidden">
        <div className="px-8 pt-8 pb-2 text-center space-y-1">
          <h1 className="text-2xl font-display font-extrabold text-white">
            Welcome to CODE<span className="text-secondary-400">ANCHOR</span>
          </h1>
          <p className="text-xs text-slate-400">
            Sign in to purchase custom-cut ropes, edit your profile, or access the Admin Console.
          </p>
        </div>
        <Suspense fallback={<div className="p-8 text-center text-slate-400 text-xs">Loading...</div>}>
          <LoginRedirectWrapper />
        </Suspense>
      </div>
    </div>
  );
}
