import Link from "next/link";
import { ArrowRight, BookOpen, Brain, Trophy } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="text-xl font-bold text-primary">FrenchUp</span>
        <Link className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted" href="/login">
          Se connecter
        </Link>
      </nav>
      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-primary">Le français, étape par étape</p>
          <h1 className="font-serif text-5xl font-bold leading-tight lg:text-6xl">Progressez avec une méthode claire et motivante.</h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">Des leçons structurées, des exercices ciblés et un suivi simple pour construire des bases solides.</p>
          <Link className="mt-8 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 font-semibold text-primary-foreground" href="/dashboard">
            Commencer <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          {[
            [BookOpen, "Leçons guidées", "Une progression du niveau A1 au C1."],
            [Brain, "Pratique active", "Des exercices avec explications immédiates."],
            [Trophy, "Suivi motivant", "XP, séries et maîtrise en un coup d’œil."],
          ].map(([Icon, title, copy]) => {
            const FeatureIcon = Icon as typeof BookOpen;
            return <div key={String(title)} className="rounded-xl border bg-card p-5 shadow-sm"><FeatureIcon className="mb-3 h-6 w-6 text-primary" /><h2 className="font-semibold">{String(title)}</h2><p className="mt-1 text-sm text-muted-foreground">{String(copy)}</p></div>;
          })}
        </div>
      </section>
    </main>
  );
}
