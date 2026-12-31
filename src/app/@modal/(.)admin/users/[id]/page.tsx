"use client";

import React from "react";
import InterceptModal from "@/components/InterceptModal";
import AdminUserDetailView from "@/components/admin/AdminUserDetailView";

export default function InterceptedAdminUserModal({ params }: { params: { id: string } }) {
  return (
    <InterceptModal
      title="Admin User Details"
      subtitle="Email is immutable; edit user details via Formik or toggle active/blocked status"
      maxWidthClass="max-w-3xl"
    >
      <AdminUserDetailView id={params.id} isModal />
    </InterceptModal>
  );
}
