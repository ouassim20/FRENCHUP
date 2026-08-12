"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  BookOpen,
  BookType,
  CheckCircle,
  Languages,
  MessageSquareText,
  Radio,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "@/lib/auth/provider";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import { getCurriculum } from "@/services/courseService";
import type { LevelCode } from "@/types/course";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StreakBadge } from "@/components/ui/streak-badge";
import { XPBadge } from "@/components/ui/xp-badge";

interface DashboardStats {
  lessonsCompleted: number;
  correctExercises: number;
  totalAttempts: number;
  currentStreak: number;
  totalXp: number;
  todayCompleted: number;
  todayTarget: number;
  mistakesToReview: number;
}

interface CatalogLesson {
  id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: number;
  estimatedMinutes: number;
  progress: number;
  level: string;
  category: "grammar" | "conjugation" | "lexicon";
}

const initialStats: DashboardStats = {
  lessonsCompleted: 0,
  correctExercises: 0,
  totalAttempts: 0,
  currentStreak: 0,
  totalXp: 0,
  todayCompleted: 0,
  todayTarget: 20,
  mistakesToReview: 0,
};

const categories = [
  {
    id: "grammar" as const,
    label: "Grammaire",
    description: "Construire des phrases justes et naturelles.",
    icon: BookType,
    accent: "bg-primary/10 text-primary",
  },
  {
    id: "conjugation" as const,
    label: "Conjugaison",
    description: "Maîtriser les temps et les verbes essentiels.",
    icon: Languages,
    accent: "bg-secondary/10 text-secondary",
  },
  {
    id: "lexicon" as const,
    label: "Lexique",
    description: "Enrichir son vocabulaire dans des situations concrètes.",
    icon: MessageSquareText,
    accent: "bg-emerald-500/10 text-emerald-600",
  },
];

const levelOptions: Array<{ code: LevelCode; name: string; focus: string }> = [
  { code: "A1", name: "Débutant", focus: "Bases et situations simples" },
  { code: "A2", name: "Élémentaire", focus: "Quotidien et premiers récits" },
  { code: "B1", name: "Intermédiaire", focus: "Autonomie et expression claire" },
  { code: "B2", name: "Avancé", focus: "Nuance et argumentation" },
  { code: "C1", name: "Autonome", focus: "Précision et style" },
];

function categoryFromModule(slug: string): CatalogLesson["category"] {
  if (slug.includes("grammaire")) return "grammar";
  if (slug.includes("lexique")) return "lexicon";
  return "conjugation";
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [stats, setStats] = useState(initialStats);
  const [catalog, setCatalog] = useState<CatalogLesson[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<LevelCode>("A1");
  const [notice, setNotice] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState<"connecting" | "live" | "offline">("connecting");

  useEffect(() => {
    if (!loading && isSupabaseConfigured && !user) {
      router.replace("/login");
    }
  }, [loading, router, user]);

  const loadStats = useCallback(async () => {
    if (!user || !isSupabaseConfigured) return;
    const today = new Date().toISOString().slice(0, 10);
    const [progress, attempts, profile, activity, mistakes] = await Promise.all([
      supabase.from("user_lesson_progress").select("status").eq("user_id", user.id),
      supabase.from("exercise_attempts").select("is_correct").eq("user_id", user.id),
      supabase.from("user_stats").select("total_xp,current_streak").eq("user_id", user.id).maybeSingle(),
      supabase.from("daily_activity").select("exercises_completed").eq("user_id", user.id).eq("date", today).maybeSingle(),
      supabase.from("user_mistakes").select("id").eq("user_id", user.id),
    ]);
    const firstError = progress.error || attempts.error || profile.error || activity.error || mistakes.error;
    if (firstError) {
      setNotice("Certaines statistiques n’ont pas pu être chargées.");
      return;
    }
    setNotice(null);
    setStats({
      lessonsCompleted: progress.data?.filter((row) => row.status === "completed" || row.status === "mastered").length ?? 0,
      correctExercises: attempts.data?.filter((row) => row.is_correct).length ?? 0,
      totalAttempts: attempts.data?.length ?? 0,
      currentStreak: profile.data?.current_streak ?? 0,
      totalXp: profile.data?.total_xp ?? 0,
      todayCompleted: activity.data?.exercises_completed ?? 0,
      todayTarget: 20,
      mistakesToReview: mistakes.data?.length ?? 0,
    });
  }, [user]);

  const loadCatalog = useCallback(async () => {
    if (!user || !isSupabaseConfigured) return;
    try {
      const curriculum = await getCurriculum();
      const lessons = curriculum.modules.flatMap((module) =>
        module.lessons.map((lesson) => ({
          id: lesson.id,
          title: lesson.title,
          slug: lesson.slug,
          description: lesson.description,
          difficulty: lesson.difficulty,
          estimatedMinutes: lesson.estimatedMinutes,
          progress: lesson.progress ?? 0,
          level: module.level.code,
          category: categoryFromModule(module.slug),
        }))
      );
      setCatalog(lessons);
    } catch {
      setNotice("Le catalogue des leçons n’a pas pu être chargé.");
    }
  }, [user]);

  useEffect(() => {
    // These callbacks perform asynchronous reads before updating dashboard state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadStats();
    void loadCatalog();
  }, [loadCatalog, loadStats]);

  useEffect(() => {
    if (!user || !isSupabaseConfigured) return;

    const refresh = () => void loadStats();
    const channel = supabase
      .channel(`dashboard-stats-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "exercise_attempts", filter: `user_id=eq.${user.id}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "user_stats", filter: `user_id=eq.${user.id}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "daily_activity", filter: `user_id=eq.${user.id}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "user_lesson_progress", filter: `user_id=eq.${user.id}` }, () => {
        refresh();
        void loadCatalog();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "user_mistakes", filter: `user_id=eq.${user.id}` }, refresh)
      .subscribe((status) => {
        if (status === "SUBSCRIBED") setLiveStatus("live");
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") setLiveStatus("offline");
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [loadCatalog, loadStats, user]);

  if (loading || (isSupabaseConfigured && !user)) {
    return <div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;
  }

  const accuracy = stats.totalAttempts ? Math.round((stats.correctExercises / stats.totalAttempts) * 100) : 0;
  const goalPercent = Math.round((stats.todayCompleted / stats.todayTarget) * 100);
  const liveLabel = liveStatus === "live" ? "En direct" : liveStatus === "offline" ? "Hors ligne" : "Synchronisation";

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 p-5 md:p-8">
          <section className="learning-hero relative mb-8 overflow-hidden rounded-3xl border bg-card px-6 py-8 shadow-sm md:px-10 md:py-10">
            <div className="relative z-10 max-w-2xl">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">Parcours {selectedLevel}</span>
                <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${liveStatus === "live" ? "text-emerald-600" : "text-muted-foreground"}`}>
                  <Radio className="h-3.5 w-3.5" /> {liveLabel}
                </span>
              </div>
              <h1 className="text-balance text-3xl font-bold tracking-tight md:text-4xl">Bonjour, {user?.user_metadata?.first_name || user?.email?.split("@")[0] || "apprenant"}.</h1>
              <p className="mt-3 max-w-xl text-base leading-7 text-muted-foreground">Progressez en français avec des leçons courtes de grammaire, de conjugaison et de lexique, puis observez vos résultats se mettre à jour instantanément.</p>
            </div>
            <div className="learning-shapes" aria-hidden="true">
              <span className="shape shape-sphere" />
              <span className="shape shape-cube" />
              <span className="shape shape-ring" />
            </div>
          </section>

          {!isSupabaseConfigured && <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">Mode aperçu : configurez Supabase dans <code>.env.local</code> pour enregistrer votre progression.</div>}
          {notice && <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{notice}</div>}

          <section id="progress" className="scroll-mt-20">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div><p className="text-sm font-semibold text-primary">Progression personnelle</p><h2 className="mt-1 text-2xl font-bold">Vos statistiques</h2></div>
              <span className="hidden items-center gap-2 text-xs text-muted-foreground sm:inline-flex"><span className={`h-2 w-2 rounded-full ${liveStatus === "live" ? "bg-emerald-500" : "bg-amber-400"}`} />{liveLabel}</span>
            </div>

            <Card className="mb-5">
              <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Target className="h-5 w-5 text-primary" />Objectif du jour</CardTitle><CardDescription>{stats.todayCompleted} exercices sur {stats.todayTarget}</CardDescription></CardHeader>
              <CardContent><ProgressBar value={goalPercent} label={`${Math.min(goalPercent, 100)} % atteint`} /></CardContent>
            </Card>

            <div className="mb-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Leçons terminées" value={stats.lessonsCompleted} icon={<BookOpen />} />
              <StatCard label="Précision" value={`${accuracy} %`} icon={<CheckCircle />} />
              <StatCard label="Série actuelle" value={<StreakBadge streak={stats.currentStreak} />} icon={<Activity />} />
              <StatCard label="Expérience" value={<XPBadge xp={stats.totalXp} />} icon={<TrendingUp />} />
            </div>
          </section>

          <section className="mb-10">
            <div className="mb-5">
              <p className="text-sm font-semibold text-primary">Votre parcours</p>
              <h2 className="mt-1 text-2xl font-bold">Les essentiels du français</h2>
              <p className="mt-2 text-sm text-muted-foreground">Choisissez un thème et avancez à votre rythme. Chaque leçon contient une explication, des exemples et des exercices corrigés.</p>
            </div>

            <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5" aria-label="Choisir un niveau de français">
              {levelOptions.map((level) => {
                const active = selectedLevel === level.code;
                const lessonCount = catalog.filter((lesson) => lesson.level === level.code).length;
                return (
                  <button
                    key={level.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedLevel(level.code)}
                    className={`rounded-xl border p-4 text-left transition ${active ? "border-primary bg-primary/10 shadow-sm ring-1 ring-primary" : "bg-card hover:border-primary/40 hover:bg-primary/5"}`}
                  >
                    <span className={`text-lg font-bold ${active ? "text-primary" : "text-foreground"}`}>{level.code}</span>
                    <span className="ml-2 text-sm font-medium">{level.name}</span>
                    <span className="mt-1 block text-xs leading-4 text-muted-foreground">{level.focus}</span>
                    <span className="mt-2 block text-xs font-medium text-primary">{lessonCount} leçons</span>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-5 xl:grid-cols-3">
              {categories.map((category) => {
                const CategoryIcon = category.icon;
                const lessons = catalog.filter((lesson) => lesson.category === category.id && lesson.level === selectedLevel);
                return (
                  <section key={category.id} className="rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="mb-5 flex items-start gap-3">
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${category.accent}`}><CategoryIcon className="h-5 w-5" /></span>
                      <div><h3 className="font-bold">{category.label}</h3><p className="mt-1 text-sm leading-5 text-muted-foreground">{category.description}</p></div>
                    </div>
                    <div className="space-y-3">
                      {lessons.map((lesson) => (
                        <Link key={lesson.id} href={`/lesson/${lesson.slug}`} className="group block rounded-xl border bg-background/60 p-4 transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-sm">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{lesson.level} · {lesson.estimatedMinutes} min</p>
                              <h4 className="mt-1 font-semibold group-hover:text-primary">{lesson.title}</h4>
                            </div>
                            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
                          </div>
                          <p className="mt-2 line-clamp-2 text-sm leading-5 text-muted-foreground">{lesson.description}</p>
                          {lesson.progress > 0 && <div className="mt-3"><ProgressBar value={lesson.progress} label={`${lesson.progress} %`} /></div>}
                        </Link>
                      ))}
                      {lessons.length === 0 && <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">Les leçons de ce niveau arrivent bientôt.</p>}
                    </div>
                  </section>
                );
              })}
            </div>
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card id="mistakes" className="scroll-mt-20">
              <CardHeader><CardTitle className="text-lg">Révision ciblée</CardTitle><CardDescription>Revenez sur les notions qui demandent encore un peu de pratique.</CardDescription></CardHeader>
              <CardContent><p className="text-3xl font-bold">{stats.mistakesToReview}</p><p className="mt-1 text-sm text-muted-foreground">point{stats.mistakesToReview === 1 ? "" : "s"} à revoir</p></CardContent>
            </Card>
            <Card id="practice" className="scroll-mt-20">
              <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Sparkles className="h-5 w-5 text-primary" />Conseil du jour</CardTitle></CardHeader>
              <CardContent className="text-sm leading-6 text-muted-foreground">Travaillez une notion à la fois : lisez la règle, observez les exemples, puis faites les exercices sans regarder la réponse. Dix minutes régulières valent mieux qu’une longue session occasionnelle.</CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: React.ReactNode; icon: React.ReactElement }) {
  return <Card><CardContent className="flex items-center justify-between p-5"><div><p className="mb-2 text-sm text-muted-foreground">{label}</p><div className="text-2xl font-bold">{value}</div></div><span className="rounded-xl bg-primary/10 p-2.5 text-primary [&>svg]:h-6 [&>svg]:w-6">{icon}</span></CardContent></Card>;
}
