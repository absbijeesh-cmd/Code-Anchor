"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

interface InterceptModalProps {
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
  onClose?: () => void;
}

export default function InterceptModal({
  title,
  subtitle,
  maxWidthClass = "max-w-4xl",
  children,
  onClose,
}: InterceptModalProps) {
  const router = useRouter();
  const handleClose = () => {
    if (onClose) onClose();
    else router.back();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-brand-navy/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={handleClose}
    >
      <div
        className={`relative w-full ${maxWidthClass} max-h-[92vh] bg-slate-900 border border-secondary-400/35 rounded-3xl shadow-2xl overflow-hidden flex flex-col`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-brand-navy border-b border-white/10 shrink-0">
          <div className="min-w-0">
            <h2 className="text-lg font-display font-bold text-white truncate">{title}</h2>
            {subtitle && (
              <p className="text-xs text-slate-400 truncate mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}
