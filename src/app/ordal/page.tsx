"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "@/lib/auth";
import { useHydrated } from "@/lib/hooks";

export default function OrdalIndexPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const session = hydrated ? getSession() : null;

  // Logged-in visitors land on the dashboard. Unauthenticated visitors are
  // redirected to login by the AdminShell guard in the ordal layout.
  useEffect(() => {
    if (hydrated && session) {
      router.replace("/ordal/dashboard");
    }
  }, [hydrated, session, router]);

  return null;
}
