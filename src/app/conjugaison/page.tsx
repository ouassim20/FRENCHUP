"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Languages,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ConjugationResponse } from "@/types/conjugation";

const commonVerbs = [
  "être", "avoir", "aller", "faire", "dire", "pouvoir", "vouloir", "savoir", "venir", "voir",
  "devoir", "prendre", "mettre", "parler", "aimer", "finir", "partir", "sortir", "écrire", "lire",
  "boire", "croire", "vivre", "connaître", "comprendre", "apprendre", "tenir", "recevoir", "ouvrir", "se souvenir",
];

const conjugationLessons = [
  { level: "A1", title: "Le présent de l’indicatif", slug: "present-indicatif", detail: "Verbes réguliers et usages du présent" },
  { level: "A1", title: "Être et avoir au présent", slug: "etre-avoir-present", detail: "Les deux auxiliaires essentiels" },
  { level: "A1", title: "Le passé composé", slug: "passe-compose", detail: "Auxiliaire et participe passé" },
  { level: "A2", title: "L’imparfait", slug: "a2-imparfait", detail: "Habitudes et descriptions passées" },
  { level: "A2", title: "Le futur proche", slug: "a2-futur-proche", detail: "Projets et actions imminentes" },
  { level: "A2", title: "Le passé récent", slug: "a2-passe-recent", detail: "Une action qui vient de finir" },
  { level: "B1", title: "Le futur simple", slug: "b1-futur-simple", detail: "Prévisions, promesses et avenir" },
  { level: "B1", title: "Le conditionnel présent", slug: "b1-conditionnel-present", detail: "Hypothèses, souhaits et politesse" },
  { level: "B1", title: "Le subjonctif présent", slug: "b1-subjonctif-present", detail: "Nécessité, souhait et émotion" },
  { level: "B2", title: "Le plus-que-parfait", slug: "b2-plus-que-parfait", detail: "L’antériorité dans le passé" },
  { level: "B2", title: "Le futur antérieur", slug: "b2-futur-anterieur", detail: "Une action achevée dans le futur" },
  { level: "C1", title: "Modes et nuances", slug: "c1-modes-nuances", detail: "Indicatif, subjonctif et conditionnel" },
];

type AuxiliaryChoice = "AUTO" | "AVOIR" | "ETRE";

export default function ConjugaisonPage() {
  const [query, setQuery] = useState("être");
  const [selectedVerb, setSelectedVerb] = useState("être");
  const [auxiliary, setAuxiliary] = useState<AuxiliaryChoice>("AUTO");
  const [gender, setGender] = useState<"M" | "F">("M");
  const [activeGroup, setActiveGroup] = useState("indicatif");
  const [data, setData] = useState<ConjugationResponse | null>(null);
  const [error, setError] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const loadVerb = useCallback(async (verb: string, aux: AuxiliaryChoice, selectedGender: "M" | "F") => {
    setLoading(true);
    setError("");
    setSuggestions([]);
    try {
      const params = new URLSearchParams({ verb, aux, gender: selectedGender });
      const response = await fetch(`/api/conjugaison?${params.toString()}`);
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error ?? "Impossible de conjuguer ce verbe.");
        setSuggestions(payload.suggestions ?? []);
        return;
      }
      setData(payload as ConjugationResponse);
    } catch {
      setError("Impossible de charger les tableaux pour le moment.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // The request synchronizes the selected verb controls with the server-side conjugation table.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadVerb(selectedVerb, auxiliary, gender);
  }, [auxiliary, gender, loadVerb, selectedVerb]);

  function searchVerb(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextVerb = query.trim();
    if (nextVerb) setSelectedVerb(nextVerb);
  }

  function chooseVerb(verb: string) {
    setQuery(verb);
    setSelectedVerb(verb);
  }

  const visibleGroups = data?.groups.filter((group) => activeGroup === "all" || group.id === activeGroup) ?? [];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 p-5 md:p-8">
          <section className="learning-hero relative mb-8 overflow-hidden rounded-3xl border bg-card px-6 py-8 shadow-sm md:px-10 md:py-10">
            <div className="relative z-10 max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-secondary/10 px-3 py-1 text-xs font-semibold text-secondary"><Languages className="h-3.5 w-3.5" />Espace 100 % conjugaison</span>
              <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight md:text-5xl">Tous les verbes, tous les temps.</h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">Cherchez un infinitif et consultez immédiatement ses tableaux complets. Progressez ensuite avec des leçons de conjugaison classées du niveau A1 au niveau C1.</p>
              <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-full border bg-background/80 px-3 py-1.5">7 826 verbes</span>
                <span className="rounded-full border bg-background/80 px-3 py-1.5">22 temps et formes</span>
                <span className="rounded-full border bg-background/80 px-3 py-1.5">5 modes</span>
              </div>
            </div>
            <div className="learning-shapes" aria-hidden="true"><span className="shape shape-sphere" /><span className="shape shape-cube" /><span className="shape shape-ring" /></div>
          </section>

          <section aria-labelledby="conjugator-title" className="mb-10">
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_18rem]">
              <Card>
                <CardHeader>
                  <CardTitle id="conjugator-title" className="text-xl">Conjuguer un verbe</CardTitle>
                  <CardDescription>Saisissez l’infinitif, par exemple « prendre », « écrire » ou « se souvenir ».</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={searchVerb} className="flex flex-col gap-3 sm:flex-row">
                    <label className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-xl border bg-background px-4 focus-within:ring-2 focus-within:ring-primary/30">
                      <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
                      <span className="sr-only">Infinitif du verbe</span>
                      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un verbe…" className="min-w-0 flex-1 bg-transparent text-base outline-none" />
                    </label>
                    <Button type="submit" className="h-12 px-6">Afficher les tableaux</Button>
                  </form>

                  <div className="mt-5 flex flex-wrap gap-2" aria-label="Verbes fréquents">
                    {commonVerbs.map((verb) => (
                      <button key={verb} type="button" onClick={() => chooseVerb(verb)} className={`rounded-full border px-3 py-1.5 text-xs font-medium transition hover:border-primary hover:text-primary ${selectedVerb === verb ? "border-primary bg-primary/10 text-primary" : "bg-background"}`}>{verb}</button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-secondary text-secondary-foreground">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg"><Sparkles className="h-5 w-5" />Réglages du tableau</CardTitle>
                  <CardDescription className="text-secondary-foreground/75">Ajustez l’auxiliaire et l’accord des temps composés.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <label className="block text-xs font-semibold uppercase tracking-wide">
                    Auxiliaire
                    <select value={auxiliary} onChange={(event) => setAuxiliary(event.target.value as AuxiliaryChoice)} className="mt-2 h-10 w-full rounded-lg border border-white/20 bg-white/10 px-3 text-sm text-white outline-none [&>option]:text-foreground">
                      <option value="AUTO">Automatique</option>
                      <option value="AVOIR">Avoir</option>
                      <option value="ETRE">Être</option>
                    </select>
                  </label>
                  <label className="block text-xs font-semibold uppercase tracking-wide">
                    Accord
                    <select value={gender} onChange={(event) => setGender(event.target.value as "M" | "F")} className="mt-2 h-10 w-full rounded-lg border border-white/20 bg-white/10 px-3 text-sm text-white outline-none [&>option]:text-foreground">
                      <option value="M">Masculin</option>
                      <option value="F">Féminin</option>
                    </select>
                  </label>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-12" aria-live="polite" aria-busy={loading}>
            {loading ? (
              <div className="flex min-h-64 items-center justify-center rounded-2xl border bg-card"><Loader2 className="h-8 w-8 animate-spin text-primary" /><span className="ml-3 text-sm text-muted-foreground">Préparation des tableaux…</span></div>
            ) : error ? (
              <Card className="border-amber-300 bg-amber-50 text-amber-950">
                <CardContent className="p-6"><p className="font-semibold">{error}</p>{suggestions.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{suggestions.map((verb) => <button key={verb} type="button" onClick={() => chooseVerb(verb)} className="rounded-full border border-amber-300 bg-white px-3 py-1.5 text-sm font-medium">{verb}</button>)}</div>}</CardContent>
              </Card>
            ) : data ? (
              <>
                <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-primary">Tableaux complets</p>
                    <h2 className="mt-1 text-3xl font-bold capitalize">{data.displayVerb}</h2>
                    <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><span>Auxiliaire : <strong className="text-foreground">{data.auxiliary === "ETRE" ? "être" : "avoir"}</strong></span>{data.pronominal && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">verbe pronominal</span>}</p>
                  </div>
                  <div className="flex flex-wrap gap-2" role="tablist" aria-label="Choisir un mode">
                    <button type="button" role="tab" aria-selected={activeGroup === "all"} onClick={() => setActiveGroup("all")} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${activeGroup === "all" ? "bg-primary text-primary-foreground" : "border bg-card"}`}>Tous</button>
                    {data.groups.map((group) => <button key={group.id} type="button" role="tab" aria-selected={activeGroup === group.id} onClick={() => setActiveGroup(group.id)} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${activeGroup === group.id ? "bg-primary text-primary-foreground" : "border bg-card"}`}>{group.label}</button>)}
                  </div>
                </div>

                <div className="space-y-8">
                  {visibleGroups.map((group) => (
                    <section key={group.id} aria-labelledby={`${group.id}-title`}>
                      <div className="mb-4"><h3 id={`${group.id}-title`} className="text-xl font-bold">{group.label}</h3><p className="mt-1 text-sm text-muted-foreground">{group.description}</p></div>
                      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                        {group.tables.map((table) => (
                          <Card key={table.id} className="overflow-hidden">
                            <CardHeader className="border-b bg-muted/30 py-4"><CardTitle className="text-base">{table.label}</CardTitle></CardHeader>
                            <CardContent className="p-0">
                              <table className="w-full text-sm">
                                <tbody className="divide-y">
                                  {table.rows.map((row, rowIndex) => (
                                    <tr key={`${row.subject}-${rowIndex}`}>
                                      {row.subject && <th scope="row" className="w-2/5 px-4 py-2.5 text-left font-medium text-muted-foreground">{row.subject}</th>}
                                      <td className={`px-4 py-2.5 font-semibold ${row.subject ? "" : "text-center text-base"}`}>{row.form}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              </>
            ) : null}
          </section>

          <section aria-labelledby="lessons-conjugation-title" className="mb-10 scroll-mt-20">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div><p className="text-sm font-semibold text-primary">Parcours guidé</p><h2 id="lessons-conjugation-title" className="mt-1 text-2xl font-bold">Leçons de conjugaison</h2><p className="mt-2 text-sm text-muted-foreground">Apprenez les temps dans un ordre progressif, puis revenez consulter les tableaux.</p></div>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">A1 → C1</span>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {conjugationLessons.map((lesson) => (
                <Link key={lesson.slug} href={`/lesson/${lesson.slug}`} className="group rounded-2xl border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md">
                  <div className="flex items-start justify-between gap-3"><span className="rounded-full bg-secondary/10 px-2.5 py-1 text-xs font-bold text-secondary">{lesson.level}</span><ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" /></div>
                  <h3 className="mt-4 font-bold group-hover:text-primary">{lesson.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{lesson.detail}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600"><Check className="h-3.5 w-3.5" />Explication + exercices</span>
                </Link>
              ))}
            </div>
            <div className="mt-5 flex justify-center"><Link href="/dashboard#lessons" className="inline-flex h-10 items-center gap-2 rounded-md border bg-background px-4 text-sm font-semibold hover:bg-muted"><BookOpen className="h-4 w-4" />Voir les 135 leçons de conjugaison</Link></div>
          </section>

          <p className="pb-4 text-center text-xs text-muted-foreground">Données de conjugaison issues du lexique linguistique ouvert Lefff. Certains verbes changent d’auxiliaire selon leur emploi transitif ou intransitif.</p>
        </main>
      </div>
    </div>
  );
}
