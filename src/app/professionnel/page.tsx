"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  CheckCircle2,
  Handshake,
  Mail,
  MessageSquareText,
  Search,
  Target,
  UserSearch,
  Users,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/lib/auth/provider";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { getCurriculum } from "@/services/courseService";
import type { LevelCode } from "@/types/course";

interface ProfessionalLesson {
  id: string;
  title: string;
  slug: string;
  description: string;
  estimatedMinutes: number;
  orderIndex: number;
  level: LevelCode;
  progress: number;
}

const levels: Array<{ code: LevelCode; name: string; promise: string }> = [
  { code: "A1", name: "Premiers pas", promise: "Échanger simplement au travail" },
  { code: "A2", name: "Opérationnel", promise: "Gérer les situations courantes" },
  { code: "B1", name: "Autonome", promise: "Collaborer et présenter clairement" },
  { code: "B2", name: "Confirmé", promise: "Argumenter et négocier" },
  { code: "C1", name: "Expert", promise: "Influencer avec précision" },
];

const themes = [
  { title: "Communication au quotidien", description: "Contacts, téléphone, visioconférence et échanges informels.", icon: MessageSquareText, accent: "bg-blue-500/10 text-blue-600" },
  { title: "Écrits professionnels", description: "Courriels, relances, comptes rendus, rapports et synthèses.", icon: Mail, accent: "bg-violet-500/10 text-violet-600" },
  { title: "Réunions et décisions", description: "Prise de parole, clarification, négociation et suivi des actions.", icon: Users, accent: "bg-emerald-500/10 text-emerald-600" },
  { title: "Carrière et recrutement", description: "CV, entretien, compétences, objectifs et évolution professionnelle.", icon: UserSearch, accent: "bg-amber-500/10 text-amber-600" },
  { title: "Projets et leadership", description: "Priorités, risques, budget, feedback et conduite du changement.", icon: BarChart3, accent: "bg-rose-500/10 text-rose-600" },
  { title: "Clients et négociation", description: "Besoin client, proposition, prix, réclamation, fidélisation et pitch.", icon: Handshake, accent: "bg-cyan-500/10 text-cyan-600" },
];

export default function ProfessionalFrenchPage() {
  const router = useRouter();
  const { user, guestProfile, loading: authLoading } = useAuth();
  const [lessons, setLessons] = useState<ProfessionalLesson[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<LevelCode>("A1");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(isSupabaseConfigured ? null : "Le catalogue professionnel nécessite la connexion aux données FrenchUp.");

  useEffect(() => {
    if (!authLoading && isSupabaseConfigured && !user && !guestProfile) {
      router.replace("/login");
    }
  }, [authLoading, guestProfile, router, user]);

  useEffect(() => {
    if (authLoading || (!user && !guestProfile && isSupabaseConfigured)) return;
    if (!isSupabaseConfigured) return;

    let active = true;
    void getCurriculum()
      .then((curriculum) => {
        if (!active) return;
        const professionalLessons = curriculum.modules
          .filter((module) => module.slug.includes("francais-professionnel"))
          .flatMap((module) => module.lessons.map((lesson) => ({
            id: lesson.id,
            title: lesson.title,
            slug: lesson.slug,
            description: lesson.description,
            estimatedMinutes: lesson.estimatedMinutes,
            orderIndex: lesson.orderIndex,
            level: module.level.code,
            progress: lesson.progress ?? 0,
          })));
        setLessons(professionalLessons);
        setError(null);
      })
      .catch(() => {
        if (active) setError("Impossible de charger les leçons professionnelles pour le moment.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [authLoading, guestProfile, user]);

  const normalizedQuery = query.trim().toLocaleLowerCase("fr");
  const visibleLessons = useMemo(() => lessons.filter((lesson) => {
    if (lesson.level !== selectedLevel) return false;
    if (!normalizedQuery) return true;
    return `${lesson.title} ${lesson.description}`.toLocaleLowerCase("fr").includes(normalizedQuery);
  }), [lessons, normalizedQuery, selectedLevel]);
  const firstLesson = lessons.find((lesson) => lesson.level === selectedLevel);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 p-5 md:p-8">
          <section className="relative mb-8 overflow-hidden rounded-3xl bg-[#072b72] px-6 py-9 text-white shadow-[0_24px_70px_rgba(7,43,114,0.2)] md:px-10 md:py-12">
            <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-cyan-300/15 blur-3xl" aria-hidden="true" />
            <div className="relative max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-200/25 bg-cyan-200/10 px-3 py-1.5 text-xs font-bold text-cyan-100"><BriefcaseBusiness className="h-4 w-4" /> Nouveau parcours</span>
              <h1 className="mt-5 text-balance text-3xl font-black tracking-[-0.04em] md:text-5xl">Le français professionnel, de votre premier échange à la prise de décision.</h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100/80">300 leçons progressives pour écrire, présenter, collaborer, négocier et évoluer avec confiance dans un environnement francophone.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {firstLesson && <Link href={`/lesson/${firstLesson.slug}`} className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#072b72] transition-transform hover:-translate-y-0.5">Commencer le niveau {selectedLevel}<ArrowRight className="h-4 w-4" /></Link>}
                <span className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 text-sm font-semibold"><CheckCircle2 className="h-4 w-4 text-cyan-200" />3 exercices par leçon</span>
              </div>
            </div>
          </section>

          <section className="mb-8 grid gap-4 md:grid-cols-3" aria-label="Résumé du parcours professionnel">
            <Stat value="300" label="leçons professionnelles" icon={<BriefcaseBusiness />} />
            <Stat value="5" label="niveaux de A1 à C1" icon={<Target />} />
            <Stat value="900" label="exercices corrigés" icon={<CheckCircle2 />} />
          </section>

          <section aria-labelledby="professional-lessons-title">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-primary">60 leçons par niveau</p>
                <h2 id="professional-lessons-title" className="mt-1 text-2xl font-bold">Choisissez votre objectif professionnel</h2>
              </div>
              <label className="flex h-11 w-full items-center gap-2 rounded-xl border bg-card px-3 shadow-sm sm:w-80">
                <Search className="h-4 w-4 text-muted-foreground" />
                <span className="sr-only">Rechercher une leçon professionnelle</span>
                <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Réunion, courriel, entretien…" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
              </label>
            </div>

            <div className="mb-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-5" aria-label="Choisir un niveau professionnel">
              {levels.map((level) => {
                const active = level.code === selectedLevel;
                return <button key={level.code} type="button" aria-pressed={active} onClick={() => setSelectedLevel(level.code)} className={`rounded-2xl border p-4 text-left transition-[background-color,border-color,transform] duration-150 hover:-translate-y-0.5 ${active ? "border-primary bg-primary/10 ring-1 ring-primary" : "bg-card hover:border-primary/40"}`}><span className={`text-lg font-black ${active ? "text-primary" : "text-foreground"}`}>{level.code}</span><span className="ml-2 text-sm font-semibold">{level.name}</span><span className="mt-2 block text-xs leading-5 text-muted-foreground">{level.promise}</span></button>;
              })}
            </div>

            {loading ? (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-64 animate-pulse rounded-2xl bg-muted" />)}</div>
            ) : error ? (
              <div className="rounded-2xl border border-destructive/25 bg-destructive/5 p-6 text-sm text-destructive">{error}</div>
            ) : (
              <div className="space-y-8">
                {themes.map((theme, themeIndex) => {
                  const ThemeIcon = theme.icon;
                  const sectionLessons = visibleLessons.filter((lesson) => Math.floor((lesson.orderIndex - 1) / 10) === themeIndex);
                  if (normalizedQuery && sectionLessons.length === 0) return null;
                  return (
                    <section key={theme.title} aria-labelledby={`theme-${themeIndex}`}>
                      <div className="mb-4 flex items-start gap-3">
                        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${theme.accent}`}><ThemeIcon className="h-5 w-5" /></span>
                        <div><h3 id={`theme-${themeIndex}`} className="font-bold">{theme.title}</h3><p className="mt-1 text-sm text-muted-foreground">{theme.description}</p></div>
                      </div>
                      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {sectionLessons.map((lesson) => (
                          <Link key={lesson.id} href={`/lesson/${lesson.slug}`} className="group rounded-2xl border bg-card p-4 shadow-sm transition-[border-color,transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md">
                            <div className="flex items-start justify-between gap-3">
                              <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">{lesson.level} · {lesson.estimatedMinutes} min</span>
                              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                            </div>
                            <h4 className="mt-2 font-bold group-hover:text-primary">{lesson.title}</h4>
                            <p className="mt-2 line-clamp-2 text-sm leading-5 text-muted-foreground">{lesson.description}</p>
                            {lesson.progress > 0 && <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${lesson.progress}%` }} /></div>}
                          </Link>
                        ))}
                      </div>
                    </section>
                  );
                })}
                {visibleLessons.length === 0 && <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">Aucune leçon ne correspond à cette recherche.</div>}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

function Stat({ value, label, icon }: { value: string; label: string; icon: React.ReactElement }) {
  return <Card><CardContent className="flex items-center gap-4 p-5"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary [&>svg]:h-5 [&>svg]:w-5">{icon}</span><div><p className="text-2xl font-black">{value}</p><p className="text-sm text-muted-foreground">{label}</p></div></CardContent></Card>;
}
