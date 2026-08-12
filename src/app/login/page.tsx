"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Eye, EyeOff, User } from "lucide-react";
import { useAuth } from "@/lib/auth/provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const loginSchema = z.object({
  email: z.string().email("Adresse e-mail invalide"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
});

const registerSchema = loginSchema.extend({
  firstName: z.string().min(2, "Le prénom doit contenir au moins 2 caractères"),
  lastName: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmPassword"],
});

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { signIn, signUp, signInWithGoogle, user, error } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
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
    if (user) router.replace("/dashboard");
  }, [router, user]);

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

  const activeError = localError || error?.message;

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-10">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>FrenchUp</CardTitle>
          <CardDescription>Maîtrisez le français, une leçon à la fois.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 grid grid-cols-2 rounded-lg bg-muted p-1">
            {(["login", "register"] as const).map((item) => (
              <button key={item} type="button" onClick={() => { setMode(item); setLocalError(null); }} className={`rounded-md px-3 py-2 text-sm font-medium ${mode === item ? "bg-background shadow-sm" : "text-muted-foreground"}`}>
                {item === "login" ? "Se connecter" : "S’inscrire"}
              </button>
            ))}
          </div>

          {mode === "login" ? (
            <form className="space-y-4" onSubmit={loginForm.handleSubmit(submitLogin)} noValidate>
              <Field label="E-mail" error={loginForm.formState.errors.email?.message}>
                <Input type="email" autoComplete="email" {...loginForm.register("email")} />
              </Field>
              <PasswordField show={showPassword} setShow={setShowPassword} error={loginForm.formState.errors.password?.message} registration={loginForm.register("password")} />
              <Button className="w-full" type="submit" disabled={loginForm.formState.isSubmitting}>
                {loginForm.formState.isSubmitting ? "Connexion…" : "Se connecter"}
              </Button>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={registerForm.handleSubmit(submitRegistration)} noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Prénom" error={registerForm.formState.errors.firstName?.message}><Input autoComplete="given-name" {...registerForm.register("firstName")} /></Field>
                <Field label="Nom" error={registerForm.formState.errors.lastName?.message}><Input autoComplete="family-name" {...registerForm.register("lastName")} /></Field>
              </div>
              <Field label="E-mail" error={registerForm.formState.errors.email?.message}><Input type="email" autoComplete="email" {...registerForm.register("email")} /></Field>
              <PasswordField show={showPassword} setShow={setShowPassword} error={registerForm.formState.errors.password?.message} registration={registerForm.register("password")} />
              <Field label="Confirmer le mot de passe" error={registerForm.formState.errors.confirmPassword?.message}><Input type={showPassword ? "text" : "password"} autoComplete="new-password" {...registerForm.register("confirmPassword")} /></Field>
              <Button className="w-full" type="submit" disabled={registerForm.formState.isSubmitting}>
                {registerForm.formState.isSubmitting ? "Création…" : "Créer mon compte"}
              </Button>
            </form>
          )}

          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />ou<span className="h-px flex-1 bg-border" /></div>
          <Button variant="outline" className="w-full gap-2" onClick={() => void signInWithGoogle().catch((caught) => setLocalError(caught instanceof Error ? caught.message : "Connexion Google impossible"))}>
            <User className="h-4 w-4" /> Continuer avec Google
          </Button>

          {activeError && <div role="alert" className="mt-5 flex gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{activeError}</div>}
        </CardContent>
      </Card>
    </main>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label>{label}</Label>{children}{error && <p className="text-xs text-destructive">{error}</p>}</div>;
}

function PasswordField({ show, setShow, error, registration }: { show: boolean; setShow: (show: boolean) => void; error?: string; registration: ReturnType<ReturnType<typeof useForm<LoginValues>>["register"]> }) {
  return <Field label="Mot de passe" error={error}><div className="relative"><Input className="pr-10" type={show ? "text" : "password"} autoComplete="current-password" {...registration} /><button type="button" aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="absolute inset-y-0 right-0 px-3 text-muted-foreground" onClick={() => setShow(!show)}>{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></Field>;
}
