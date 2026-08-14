"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AuthError, User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import { siteBasePath } from "@/lib/site";

type Credentials = { email: string; password: string };
type SignUpCredentials = Credentials & {
  options?: { data?: Record<string, unknown> };
};

export type GuestAvatar = "leo" | "camille";

export interface GuestProfile {
  firstName: string;
  avatar: GuestAvatar;
}

const GUEST_STORAGE_KEY = "frenchup-guest-profile";

interface AuthContextValue {
  user: User | null;
  guestProfile: GuestProfile | null;
  loading: boolean;
  error: AuthError | Error | null;
  signIn: (credentials: Credentials) => Promise<void>;
  signUp: (credentials: SignUpCredentials) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  continueAsGuest: (profile: GuestProfile) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [guestProfile, setGuestProfile] = useState<GuestProfile | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<AuthError | Error | null>(null);

  useEffect(() => {
    try {
      const savedGuest = window.localStorage.getItem(GUEST_STORAGE_KEY);
      if (savedGuest) {
        const parsed = JSON.parse(savedGuest) as GuestProfile;
        if (parsed.firstName && (parsed.avatar === "leo" || parsed.avatar === "camille")) {
          // Local storage is the external source of truth for the device-only guest session.
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setGuestProfile(parsed);
        }
      }
    } catch {
      window.localStorage.removeItem(GUEST_STORAGE_KEY);
    }

    if (!isSupabaseConfigured) {
      return;
    }

    let mounted = true;
    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!mounted) return;
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        setGuestProfile(null);
        window.localStorage.removeItem(GUEST_STORAGE_KEY);
      }
      setError(sessionError);
      setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        setGuestProfile(null);
        window.localStorage.removeItem(GUEST_STORAGE_KEY);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (credentials: Credentials) => {
    setError(null);
    if (!isSupabaseConfigured) {
      throw new Error("Supabase n’est pas configuré. Ajoutez les variables NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY.");
    }
    const { error: authError } = await supabase.auth.signInWithPassword(credentials);
    if (authError) {
      setError(authError);
      throw authError;
    }
    setGuestProfile(null);
    window.localStorage.removeItem(GUEST_STORAGE_KEY);
  }, []);

  const signUp = useCallback(async ({ email, password, options }: SignUpCredentials) => {
    setError(null);
    if (!isSupabaseConfigured) {
      throw new Error("Supabase n’est pas configuré. Ajoutez les variables d’environnement requises.");
    }
    const { error: authError } = await supabase.auth.signUp({ email, password, options });
    if (authError) {
      setError(authError);
      throw authError;
    }
    setGuestProfile(null);
    window.localStorage.removeItem(GUEST_STORAGE_KEY);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setError(null);
    if (!isSupabaseConfigured) {
      throw new Error("Supabase n’est pas configuré.");
    }
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}${siteBasePath}/dashboard` },
    });
    if (authError) {
      setError(authError);
      throw authError;
    }
  }, []);

  const continueAsGuest = useCallback((profile: GuestProfile) => {
    setError(null);
    setGuestProfile(profile);
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(profile));
    setLoading(false);
  }, []);

  const signOut = useCallback(async () => {
    setGuestProfile(null);
    window.localStorage.removeItem(GUEST_STORAGE_KEY);
    if (isSupabaseConfigured) {
      const { error: authError } = await supabase.auth.signOut();
      if (authError) {
        setError(authError);
        throw authError;
      }
    }
  }, []);

  const value = useMemo(
    () => ({ user, guestProfile, loading, error, signIn, signUp, signInWithGoogle, continueAsGuest, signOut }),
    [user, guestProfile, loading, error, signIn, signUp, signInWithGoogle, continueAsGuest, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth doit être utilisé dans AuthProvider");
  return value;
}
