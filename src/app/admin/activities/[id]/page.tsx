import React from "react";
import AdminActivityDetailView from "@/components/admin/AdminActivityDetailView";

export default function AdminActivityDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-screen bg-brand-navy">
      <AdminActivityDetailView id={params.id} />
    </div>
  );
}
