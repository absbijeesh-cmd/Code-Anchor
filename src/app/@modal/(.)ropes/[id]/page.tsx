"use client";

import React, { Suspense } from "react";
import InterceptModal from "@/components/InterceptModal";
import RopeDetailView from "@/components/RopeDetailView";

export default function InterceptedRopeModal({ params }: { params: { id: string } }) {
  return (
    <InterceptModal
      title="Customize Rope & Pricing"
      subtitle="Update gauge, length, and color to calculate live custom price"
      maxWidthClass="max-w-5xl"
    >
      <Suspense fallback={<div className="py-16 text-center text-slate-400">Loading...</div>}>
        <RopeDetailView id={params.id} isModal />
      </Suspense>
    </InterceptModal>
  );
}
