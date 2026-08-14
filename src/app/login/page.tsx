"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { z } from "zod";
import { AlertCircle, ArrowLeft, ArrowRight, Check, Eye, EyeOff, Sparkles, UserRound } from "lucide-react";
import { useAuth, type GuestAvatar } from "@/lib/auth/provider";
import { companions } from "@/lib/companions";
import { withBasePath } from "@/lib/site";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const loginSchema = z.object({
  email: z.string().email("Adresse e-mail invalide"),
  password: z.string().min(1, "Le mot de passe est requis"),
});

const registerSchema = loginSchema.extend({
  password: z.string()
    .min(10, "Le mot de passe doit contenir au moins 10 caractères")
    .regex(/[A-Za-zÀ-ÿ]/, "Ajoutez au moins une lettre")
    .regex(/[0-9]/, "Ajoutez au moins un chiffre"),
  firstName: z.string().min(2, "Le prénom doit contenir au moins 2 caractères"),
  lastName: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmPassword"],
});

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;
type Mode = "login" | "register" | "guest";

export default function LoginPage() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { signIn, signUp, signInWithGoogle, continueAsGuest, user, guestProfile, error } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [selectedAvatar, setSelectedAvatar] = useState<GuestAvatar | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", password: "", confirmPassword: "", firstName: "", lastName: "" },
  });

  useEffect(() => {
    if (user || guestProfile) router.replace("/dashboard");
  }, [guestProfile, router, user]);

  async function submitLogin(values: LoginValues) {
    setLocalError(null);
    try {
      await signIn(values);
      router.replace("/dashboard");
    } catch (caught) {
      setLocalError(caught instanceof Error ? caught.message : "Connexion impossible");
    }
  }

  async function submitRegistration(values: RegisterValues) {
    setLocalError(null);
    try {
      await signUp({
        email: values.email,
        password: values.password,
        options: { data: { first_name: values.firstName, last_name: values.lastName } },
      });
      router.replace("/dashboard");
    } catch (caught) {
      setLocalError(caught instanceof Error ? caught.message : "Inscription impossible");
    }
  }

  function openGuestMode() {
    setLocalError(null);
    setMode("guest");
  }

  function enterAsGuest() {
    if (!selectedAvatar) {
      setLocalError("Choisissez votre compagnon avant de continuer.");
      return;
    }
    continueAsGuest({ firstName: "Invité", avatar: selectedAvatar });
    router.replace("/dashboard");
  }

  const previewAvatar = selectedAvatar ?? "leo";
  const activeError = localError || error?.message;
  const transition = reduceMotion
    ? { duration: 0.18 }
    : { duration: 0.42, ease: [0.23, 1, 0.32, 1] as const };

  return (
    <main className="login-stage relative min-h-screen overflow-hidden bg-[#03194f] px-4 py-5 text-white sm:px-6 lg:px-10">
      <Image src={withBasePath("/design/login-blue-3d.webp")} alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(1,16,56,0.2),rgba(0,69,203,0.1))]" aria-hidden="true" />

      <div className="relative mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-7xl flex-col">
        <header className="flex items-center justify-between py-2">
          <button type="button" onClick={() => router.push("/")} className="focus-ring inline-flex items-center gap-3 rounded-full">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-lg font-black shadow-[0_14px_34px_rgba(0,0,0,0.18)] backdrop-blur-xl">F</span>
            <span className="text-lg font-extrabold tracking-[-0.03em]">FRENCHUP</span>
          </button>
          <span className="hidden rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white/80 backdrop-blur-md sm:inline-flex">700 leçons · Français général et professionnel</span>
        </header>

        <div className="grid flex-1 items-center gap-6 py-5 lg:grid-cols-[minmax(18rem,0.9fr)_minmax(14rem,0.58fr)_minmax(24rem,31rem)] lg:gap-6 xl:gap-10">
          <section className="hidden max-w-md lg:block">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-200/30 bg-cyan-200/10 px-4 py-2 text-sm font-semibold text-cyan-50 backdrop-blur-xl"><Sparkles className="h-4 w-4" /> Apprenez à votre rythme</span>
            <h1 className="text-balance text-5xl font-black leading-[0.98] tracking-[-0.055em] xl:text-6xl">Le français devient votre terrain de jeu.</h1>
            <p className="mt-5 max-w-md text-base leading-7 text-blue-100/80">Des leçons courtes, de la conjugaison complète et 300 leçons de français professionnel.</p>
          </section>

          <section className="relative hidden min-h-[39rem] lg:block" aria-label={`Compagnon ${companions[previewAvatar].name}`}>
            <div className="absolute inset-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={previewAvatar}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, transform: "translate3d(34px, 18px, 0) scale(0.96)" }}
                  animate={{ opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, transform: "translate3d(-24px, 12px, 0) scale(0.97)" }}
                  transition={transition}
                  className="absolute inset-0"
                >
                  <Image src={companions[previewAvatar].image} alt={`${companions[previewAvatar].name}, votre compagnon d'apprentissage 3D`} fill priority sizes="(min-width: 1280px) 330px, 22vw" className="object-contain object-center drop-shadow-[0_38px_42px_rgba(0,12,53,0.48)]" />
                </motion.div>
              </AnimatePresence>
            </div>
          </section>

          <section className="login-glass mx-auto w-full max-w-[31rem] rounded-[2rem] border border-white/24 bg-white/12 p-5 shadow-[0_32px_90px_rgba(0,15,65,0.46)] backdrop-blur-2xl sm:p-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, transform: reduceMotion ? "none" : "translate3d(0, 10px, 0)" }}
                animate={{ opacity: 1, transform: "translate3d(0, 0, 0)" }}
                exit={{ opacity: 0, transform: reduceMotion ? "none" : "translate3d(0, -8px, 0)" }}
                transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              >
                {mode === "guest" ? (
                  <GuestPanel selectedAvatar={selectedAvatar} onSelect={(avatar) => { setSelectedAvatar(avatar); setLocalError(null); }} onBack={() => { setMode("login"); setLocalError(null); }} onContinue={enterAsGuest} />
                ) : (
                  <>
                    <div className="mb-6">
                      <p className="text-sm font-semibold text-cyan-200">Bienvenue sur FrenchUp</p>
                      <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.035em]">{mode === "login" ? "Heureux de vous revoir." : "Créez votre espace."}</h2>
                      <p className="mt-2 text-sm leading-6 text-blue-100/72">{mode === "login" ? "Reprenez exactement là où vous vous êtes arrêté." : "Commencez votre parcours en quelques secondes."}</p>
                    </div>

                    <div className="mb-6 grid grid-cols-2 rounded-2xl border border-white/15 bg-[#021747]/35 p-1.5">
                      {(["login", "register"] as const).map((item) => (
                        <button key={item} type="button" onClick={() => { setMode(item); setLocalError(null); }} className={`focus-ring rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors duration-150 ${mode === item ? "bg-white text-[#063282] shadow-lg" : "text-blue-100/70 hover:text-white"}`}>
                          {item === "login" ? "Se connecter" : "S’inscrire"}
                        </button>
                      ))}
                    </div>

                    {mode === "login" ? (
                      <form className="space-y-4" onSubmit={loginForm.handleSubmit(submitLogin)} noValidate>
                        <Field label="Adresse e-mail" error={loginForm.formState.errors.email?.message}><Input className="login-input h-12 border-white/20 bg-white/10 text-white placeholder:text-blue-100/45" type="email" autoComplete="email" placeholder="vous@exemple.com" {...loginForm.register("email")} /></Field>
                        <PasswordField show={showPassword} setShow={setShowPassword} error={loginForm.formState.errors.password?.message} registration={loginForm.register("password")} />
                        <button className="focus-ring flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-[#063282] shadow-[0_14px_36px_rgba(0,12,53,0.28)] transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-[0_18px_42px_rgba(0,12,53,0.34)] disabled:opacity-60" type="submit" disabled={loginForm.formState.isSubmitting}>
                          {loginForm.formState.isSubmitting ? "Connexion…" : "Se connecter"}<ArrowRight className="h-4 w-4" />
                        </button>
                      </form>
                    ) : (
                      <form className="space-y-4" onSubmit={registerForm.handleSubmit(submitRegistration)} noValidate>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Prénom" error={registerForm.formState.errors.firstName?.message}><Input className="login-input h-12 border-white/20 bg-white/10 text-white" autoComplete="given-name" {...registerForm.register("firstName")} /></Field>
                          <Field label="Nom" error={registerForm.formState.errors.lastName?.message}><Input className="login-input h-12 border-white/20 bg-white/10 text-white" autoComplete="family-name" {...registerForm.register("lastName")} /></Field>
                        </div>
                        <Field label="Adresse e-mail" error={registerForm.formState.errors.email?.message}><Input className="login-input h-12 border-white/20 bg-white/10 text-white" type="email" autoComplete="email" {...registerForm.register("email")} /></Field>
                        <PasswordField show={showPassword} setShow={setShowPassword} error={registerForm.formState.errors.password?.message} registration={registerForm.register("password")} />
                        <Field label="Confirmer le mot de passe" error={registerForm.formState.errors.confirmPassword?.message}><Input className="login-input h-12 border-white/20 bg-white/10 text-white" type={showPassword ? "text" : "password"} autoComplete="new-password" {...registerForm.register("confirmPassword")} /></Field>
                        <button className="focus-ring flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-[#063282] shadow-lg" type="submit" disabled={registerForm.formState.isSubmitting}>{registerForm.formState.isSubmitting ? "Création…" : "Créer mon compte"}<ArrowRight className="h-4 w-4" /></button>
                      </form>
                    )}

                    <div className="my-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-100/50"><span className="h-px flex-1 bg-white/15" />ou continuer avec<span className="h-px flex-1 bg-white/15" /></div>
                    <button type="button" className="focus-ring flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/8 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/15" onClick={() => void signInWithGoogle().catch((caught) => setLocalError(caught instanceof Error ? caught.message : "Connexion Google impossible"))}><UserRound className="h-4 w-4" /> Google</button>
                    <button type="button" onClick={openGuestMode} className="focus-ring mt-3 flex h-12 w-full items-center justify-between rounded-xl border border-cyan-200/30 bg-cyan-200/10 px-4 text-sm font-bold text-cyan-50 transition-[background-color,transform] duration-150 hover:-translate-y-0.5 hover:bg-cyan-200/16"><span className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4" />Entrer comme invité</span><ArrowRight className="h-4 w-4" /></button>
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {activeError && <div role="alert" className="mt-5 flex gap-2 rounded-xl border border-rose-200/35 bg-rose-400/15 p-3 text-sm text-rose-50"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{activeError}</div>}
          </section>
        </div>
      </div>
    </main>
  );
}

function GuestPanel({ selectedAvatar, onSelect, onBack, onContinue }: { selectedAvatar: GuestAvatar | null; onSelect: (avatar: GuestAvatar) => void; onBack: () => void; onContinue: () => void }) {
  return (
    <div>
      <button type="button" onClick={onBack} className="focus-ring mb-5 inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-blue-100/75 hover:text-white"><ArrowLeft className="h-4 w-4" />Retour</button>
      <p className="text-sm font-semibold text-cyan-200">Mode invité</p>
      <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.035em]">Choisissez votre compagnon.</h2>
      <p className="mt-2 text-sm leading-6 text-blue-100/72">Dites-nous simplement qui vous êtes : le personnage correspondant vous accompagnera dans le dashboard.</p>

      <div className="mt-6 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Choix du compagnon">
        {(Object.entries(companions) as Array<[GuestAvatar, (typeof companions)[GuestAvatar]]>).map(([avatar, companion]) => {
          const selected = selectedAvatar === avatar;
          return (
            <button key={avatar} type="button" role="radio" aria-checked={selected} onClick={() => onSelect(avatar)} className={`focus-ring group relative overflow-hidden rounded-2xl border p-3 text-left transition-[background-color,border-color,transform] duration-200 ${selected ? "-translate-y-1 border-cyan-200/80 bg-cyan-200/18" : "border-white/16 bg-white/7 hover:-translate-y-0.5 hover:bg-white/12"}`}>
              {selected && <span className="absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-cyan-200 text-[#05337e]"><Check className="h-3.5 w-3.5" /></span>}
              <div className="relative mx-auto h-36 w-full sm:h-40"><Image src={companion.image} alt="" fill sizes="180px" className="object-contain object-bottom drop-shadow-[0_14px_18px_rgba(0,0,0,0.3)]" /></div>
              <span className="mt-2 block text-center text-sm font-bold">{companion.label}</span>
              <span className="mt-1 block text-center text-xs text-blue-100/58">avec {companion.name}</span>
            </button>
          );
        })}
      </div>

      <button type="button" onClick={onContinue} className="focus-ring mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-[#063282] shadow-[0_14px_36px_rgba(0,12,53,0.28)] transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5">Continuer sans compte <ArrowRight className="h-4 w-4" /></button>
      <p className="mt-3 text-center text-xs leading-5 text-blue-100/55">Votre choix reste enregistré sur cet appareil.</p>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label className="text-blue-50">{label}</Label>{children}{error && <p className="text-xs text-rose-200">{error}</p>}</div>;
}

function PasswordField({ show, setShow, error, registration }: { show: boolean; setShow: (show: boolean) => void; error?: string; registration: ReturnType<ReturnType<typeof useForm<LoginValues>>["register"]> }) {
  return <Field label="Mot de passe" error={error}><div className="relative"><Input className="login-input h-12 border-white/20 bg-white/10 pr-11 text-white" type={show ? "text" : "password"} autoComplete="current-password" {...registration} /><button type="button" aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="focus-ring absolute inset-y-0 right-0 rounded-r-xl px-3 text-blue-100/65 hover:text-white" onClick={() => setShow(!show)}>{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></Field>;
}
