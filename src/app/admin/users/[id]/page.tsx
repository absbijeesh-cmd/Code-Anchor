import React from "react";
import AdminUserDetailView from "@/components/admin/AdminUserDetailView";

export default function AdminUserDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-screen bg-brand-navy">
      <AdminUserDetailView id={params.id} />
    </div>
  );
}
