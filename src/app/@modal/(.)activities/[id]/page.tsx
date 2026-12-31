"use client";

import React from "react";
import InterceptModal from "@/components/InterceptModal";
import ActivityDetailView from "@/components/ActivityDetailView";

export default function InterceptedActivityModal({ params }: { params: { id: string } }) {
  return (
    <InterceptModal
      title="Customize Activity Package"
      subtitle="Update area, rope length, gauge, and color to calculate live pricing"
      maxWidthClass="max-w-5xl"
    >
      <ActivityDetailView id={params.id} isModal />
    </InterceptModal>
  );
}
