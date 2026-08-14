import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SupabaseProvider } from "@/lib/supabase/provider";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/auth/provider";
import { QueryProvider } from "@/lib/query-provider";

export const metadata: Metadata = {
  title: "FrenchUp — Maîtrisez le français",
  description:
    "Une plateforme moderne pour apprendre le français, progresser et pratiquer chaque jour.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" suppressHydrationWarning data-scroll-behavior="smooth">
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <QueryProvider>
          <ThemeProvider defaultTheme="light" storageKey="frenchup-theme">
            <SupabaseProvider>
              <AuthProvider>
                {children}
                <Toaster />
              </AuthProvider>
            </SupabaseProvider>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
