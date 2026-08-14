import type { GuestAvatar } from "@/lib/auth/provider";
import { withBasePath } from "@/lib/site";

export const companions: Record<GuestAvatar, { name: string; label: string; image: string }> = {
  leo: { name: "Léo", label: "Je suis un homme", image: withBasePath("/characters/leo-3d.webp") },
  camille: { name: "Camille", label: "Je suis une femme", image: withBasePath("/characters/camille-3d.webp") },
};
