"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import InterceptModal from "@/components/InterceptModal";
import AuthForm from "@/components/AuthForm";

function InterceptedLoginContent() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");

  return (
    <AuthForm
      isModal
      redirectTo={next || undefined}
      onSuccess={() => {
        if (next) {
          window.location.href = next;
        } else {
          router.back();
        }
      }}
    />
  );
}

export default function InterceptedLoginModal() {
  return (
    <InterceptModal
      title="Sign In to CodeAnchor"
      subtitle="Authenticate to complete purchases or edit your profile"
      maxWidthClass="max-w-md"
    >
      <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading...</div>}>
        <InterceptedLoginContent />
      </Suspense>
    </InterceptModal>
  );
}
