"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BookOpen, BriefcaseBusiness, ClipboardList, FolderOpen, Gauge, Home, Languages, Lightbulb, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { title: "Accueil", href: "/dashboard", icon: Gauge },
  { title: "Conjugaison", href: "/conjugaison", icon: Languages },
  { title: "Français professionnel", href: "/professionnel", icon: BriefcaseBusiness },
  { title: "Les 700 leçons", href: "/dashboard#lessons", icon: BookOpen },
  { title: "Astuces", href: "/dashboard#tips", icon: Lightbulb },
  { title: "Pratiquer", href: "/dashboard#practice", icon: ClipboardList },
  { title: "Mes erreurs", href: "/dashboard#mistakes", icon: FolderOpen },
  { title: "Progression", href: "/dashboard#progress", icon: Sparkles },
];

export function Sidebar() {
  const pathname = usePathname();
  const [activeHash, setActiveHash] = useState("");

  useEffect(() => {
    const syncHash = () => setActiveHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  return (
    <aside className="hidden w-64 shrink-0 border-r bg-card lg:block">
      <div className="sticky top-0 flex h-screen flex-col">
        <Link href="/" className="flex h-16 items-center gap-2 border-b px-6 font-bold text-primary"><Home className="h-5 w-5" />FrenchUp</Link>
        <nav className="space-y-1 p-3">
          {navigation.map((item) => {
            const [itemPath, itemHash = ""] = item.href.split("#");
            const hash = itemHash ? `#${itemHash}` : "";
            const active = pathname === itemPath && activeHash === hash;
            return <Link key={item.title} href={item.href} onClick={() => setActiveHash(hash)} className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground", active && "bg-primary/10 font-medium text-primary")}><item.icon className="h-4 w-4" />{item.title}</Link>;
          })}
        </nav>
      </div>
    </aside>
  );
}
