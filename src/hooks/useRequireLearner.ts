"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/provider";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export function useRequireLearner() {
  const router = useRouter();
  const auth = useAuth();
  const { user, guestProfile, loading } = auth;

  useEffect(() => {
    if (!loading && isSupabaseConfigured && !user && !guestProfile) {
      router.replace("/login");
    }
  }, [guestProfile, loading, router, user]);

  return {
    ...auth,
    accessPending: loading || (isSupabaseConfigured && !user && !guestProfile),
  };
}
