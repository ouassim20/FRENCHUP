import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SupabaseProvider } from "@/lib/supabase/provider";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/auth/provider";
import { QueryProvider } from "@/lib/query-provider";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://frenchup-app.ouassim-tijani214148.chatgpt.site"),
  title: "FrenchUp — Maîtrisez le français",
  description:
    "Une plateforme moderne pour apprendre le français, progresser et pratiquer chaque jour.",
  openGraph: {
    title: "FrenchUp — 700 leçons pour maîtriser le français",
    description: "Français général et professionnel, conjugaison et pratique guidée pour progresser à votre rythme.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "FrenchUp, 700 leçons dont 300 de français professionnel" }],
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FrenchUp — Maîtrisez le français",
    description: "700 leçons, dont 300 de français professionnel, une conjugaison complète et un parcours guidé.",
    images: ["/og.png"],
  },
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
