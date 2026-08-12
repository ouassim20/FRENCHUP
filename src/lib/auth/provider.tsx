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

type Credentials = { email: string; password: string };
type SignUpCredentials = Credentials & {
  options?: { data?: Record<string, unknown> };
};

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  error: AuthError | Error | null;
  signIn: (credentials: Credentials) => Promise<void>;
  signUp: (credentials: SignUpCredentials) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<AuthError | Error | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    let mounted = true;
    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!mounted) return;
      setUser(data.session?.user ?? null);
      setError(sessionError);
      setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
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
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setError(null);
    if (!isSupabaseConfigured) {
      throw new Error("Supabase n’est pas configuré.");
    }
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (authError) {
      setError(authError);
      throw authError;
    }
  }, []);

  const signOut = useCallback(async () => {
    const { error: authError } = await supabase.auth.signOut();
    if (authError) {
      setError(authError);
      throw authError;
    }
  }, []);

  const value = useMemo(
    () => ({ user, loading, error, signIn, signUp, signInWithGoogle, signOut }),
    [user, loading, error, signIn, signUp, signInWithGoogle, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth doit être utilisé dans AuthProvider");
  return value;
}
