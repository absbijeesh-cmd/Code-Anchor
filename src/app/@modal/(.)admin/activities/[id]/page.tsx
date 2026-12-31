"use client";

import React from "react";
import InterceptModal from "@/components/InterceptModal";
import AdminActivityDetailView from "@/components/admin/AdminActivityDetailView";

export default function InterceptedAdminActivityModal({ params }: { params: { id: string } }) {
  return (
    <InterceptModal
      title="Admin Activity Details"
      subtitle="Update area, length, color, edit via Formik, or change status"
      maxWidthClass="max-w-4xl"
    >
      <AdminActivityDetailView id={params.id} isModal />
    </InterceptModal>
  );
}
