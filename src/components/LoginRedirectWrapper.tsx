"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import AuthForm from "@/components/AuthForm";

export default function LoginRedirectWrapper() {
  const params = useSearchParams();
  const next = params.get("next") || undefined;
  return <AuthForm redirectTo={next} />;
}
