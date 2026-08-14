"use client";

import Image from "next/image";
import { Bell, LogOut, Moon, Search, Sun } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/provider";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";

export function Header() {
  const router = useRouter();
  const { user, guestProfile, signOut } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/90 px-4 backdrop-blur lg:px-8">
      <label className="hidden max-w-sm flex-1 items-center gap-2 rounded-md border bg-background px-3 sm:flex">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input aria-label="Rechercher" className="h-9 w-full bg-transparent text-sm outline-none" placeholder="Rechercher une leçon…" />
      </label>
      <div className="ml-auto flex items-center gap-2">
        <Button variant="ghost" size="icon" aria-label="Changer de thème" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
        <Button variant="ghost" size="icon" aria-label="Notifications"><Bell className="h-4 w-4" /></Button>
        {user || guestProfile ? (
          <>
          {guestProfile && (
            <span className="hidden items-center gap-2 rounded-full bg-primary/8 py-1 pl-1 pr-3 text-xs font-semibold text-primary sm:inline-flex">
              <span className="relative h-7 w-7 overflow-hidden rounded-full bg-primary/10">
                <Image src={guestProfile.avatar === "camille" ? "/characters/camille-3d.webp" : "/characters/leo-3d.webp"} alt="" fill sizes="28px" className="object-cover object-top" />
              </span>
              Mode invité
            </span>
          )}
          <Button variant="outline" size="sm" className="gap-2" onClick={() => void signOut().then(() => router.replace("/login"))}>
            <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Déconnexion</span>
          </Button>
          </>
        ) : (
          <Button size="sm" onClick={() => router.push("/login")}>Connexion</Button>
        )}
      </div>
    </header>
  );
}
