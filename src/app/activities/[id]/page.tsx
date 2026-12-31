import React from "react";
import ActivityDetailView from "@/components/ActivityDetailView";

export default function ActivityDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-screen bg-brand-navy">
      <ActivityDetailView id={params.id} />
    </div>
  );
}
