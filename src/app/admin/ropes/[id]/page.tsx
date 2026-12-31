import React from "react";
import AdminRopeDetailView from "@/components/admin/AdminRopeDetailView";

export default function AdminRopeDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-screen bg-brand-navy">
      <AdminRopeDetailView id={params.id} />
    </div>
  );
}
