"use client";

import React from "react";
import InterceptModal from "@/components/InterceptModal";
import AdminRopeDetailView from "@/components/admin/AdminRopeDetailView";

export default function InterceptedAdminRopeModal({ params }: { params: { id: string } }) {
  return (
    <InterceptModal
      title="Admin Rope Details"
      subtitle="Update gauge, length, color, edit via Formik, or change status"
      maxWidthClass="max-w-4xl"
    >
      <AdminRopeDetailView id={params.id} isModal />
    </InterceptModal>
  );
}
