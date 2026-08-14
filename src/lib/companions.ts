import type { GuestAvatar } from "@/lib/auth/provider";

export const companions: Record<GuestAvatar, { name: string; label: string; image: string }> = {
  leo: { name: "Léo", label: "Je suis un homme", image: "/characters/leo-3d.webp" },
  camille: { name: "Camille", label: "Je suis une femme", image: "/characters/camille-3d.webp" },
};
