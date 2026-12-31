import React, { Suspense } from "react";
import RopeDetailView from "@/components/RopeDetailView";

export default function RopeDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-screen bg-brand-navy">
      <Suspense fallback={<div className="pt-32 text-center text-slate-400">Loading...</div>}>
        <RopeDetailView id={params.id} />
      </Suspense>
    </div>
  );
}
