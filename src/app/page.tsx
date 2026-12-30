import Link from "next/link";
import { ArrowRight, CheckCircle2, Link2, ListChecks, ShieldCheck } from "lucide-react";
import { auth } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function Home() {
  const session = await auth();
  const isLoggedIn = !!session?.user?.id;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500 font-bold">O</div>
          <span className="text-lg font-semibold tracking-tight">OnboardFlow</span>
        </div>
        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <Button asChild className="bg-white text-slate-950 hover:bg-slate-100">
              <Link href="/dashboard">Go to Dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" className="text-white hover:bg-white/10 hover:text-white">
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild className="bg-white text-slate-950 hover:bg-slate-100">
                <Link href="/register">Get started</Link>
              </Button>
            </>
          )}
        </div>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-6xl gap-10 px-6 pb-16 pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pt-20">
          <div className="space-y-6">
            <Badge className="bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500/15">
              Client onboarding, without the chaos
            </Badge>
            <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Onboard clients with a magic link, not 20 emails.
            </h1>
            <p className="max-w-xl text-lg text-slate-300">
              OnboardFlow gives agencies a branded client portal for file requests, approvals, and info collection —
              so every project starts fast and stays organized.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="bg-indigo-500 text-white hover:bg-indigo-400">
                <Link href={isLoggedIn ? "/dashboard" : "/register"}>
                  {isLoggedIn ? "Go to Dashboard" : "Get started free"}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">
                <Link href="/login">Try live demo</Link>
              </Button>
            </div>
            <p className="text-sm text-slate-400">
              Free plan includes 1 active client. Upgrade to Pro ($29/mo) for unlimited clients + custom branding.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
            <div className="rounded-xl border border-white/10 bg-slate-900 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">PixelCraft Studio</p>
                  <p className="mt-1 text-xl font-semibold">Website Launch Onboarding</p>
                </div>
                <Badge className="bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/15">In review</Badge>
              </div>
              <div className="mt-6 space-y-3">
                {[
                  "Brand Logo & Assets",
                  "Homepage Copy & Bio",
                  "Final Design Sign-Off",
                ].map((item, i) => (
                  <div key={item} className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-4 py-3">
                    <CheckCircle2 className={`size-4 ${i < 2 ? "text-emerald-400" : "text-slate-500"}`} />
                    <span className="text-sm text-slate-200">{item}</span>
                    <span className="ml-auto text-xs text-slate-400">{i < 2 ? "Submitted" : "Pending"}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5">
                <div className="mb-2 flex justify-between text-xs text-slate-400">
                  <span>Onboarding progress</span>
                  <span>67%</span>
                </div>
                <div className="h-2 rounded-full bg-white/10">
                  <div className="h-2 w-2/3 rounded-full bg-indigo-400" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-white/10 bg-white/[0.03]">
          <div className="mx-auto w-full max-w-6xl px-6 py-16">
            <div className="mb-10 max-w-2xl">
              <p className="text-sm font-medium text-indigo-300">How it works</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">Three steps to a smoother client kickoff</h2>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              <FeatureCard
                icon={<ListChecks className="size-5 text-indigo-300" />}
                title="1. Create a checklist"
                description="Pick a starter template (Website Launch or Brand Identity) or build your own onboarding checklist."
              />
              <FeatureCard
                icon={<Link2 className="size-5 text-indigo-300" />}
                title="2. Share a magic link"
                description="Send your client a secure, no-password portal link to upload files, answer questions, and approve work."
              />
              <FeatureCard
                icon={<ShieldCheck className="size-5 text-indigo-300" />}
                title="3. Review & approve"
                description="Track submissions in your dashboard, request changes, and mark items approved as the project moves forward."
              />
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 py-16">
          <div className="mb-10 text-center">
            <p className="text-sm font-medium text-indigo-300">Pricing</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Simple pricing for agencies</h2>
            <p className="mt-3 text-slate-300">Start free, upgrade when you need more clients and your own branding.</p>
          </div>
          <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
            <Card className="border-white/10 bg-white/5 text-white">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Free</CardTitle>
                  <Badge variant="secondary">$0</Badge>
                </div>
                <CardDescription className="text-slate-300">For freelancers getting started</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-200">
                <PriceItem>1 active client</PriceItem>
                <PriceItem>Magic link portal</PriceItem>
                <PriceItem>Checklist submissions & approvals</PriceItem>
                <PriceItem>Default OnboardFlow branding</PriceItem>
              </CardContent>
            </Card>
            <Card className="border-indigo-400/40 bg-indigo-500/10 text-white">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Pro</CardTitle>
                  <Badge className="bg-indigo-500 text-white hover:bg-indigo-500">$29/mo</Badge>
                </div>
                <CardDescription className="text-slate-300">For agencies scaling client work</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-200">
                <PriceItem>Unlimited clients</PriceItem>
                <PriceItem>Magic link portal</PriceItem>
                <PriceItem>Checklist submissions & approvals</PriceItem>
                <PriceItem>Custom logo & brand color</PriceItem>
              </CardContent>
            </Card>
          </div>
          <div className="mt-10 flex justify-center">
            <Button asChild size="lg" className="bg-white text-slate-950 hover:bg-slate-100">
              <Link href={isLoggedIn ? "/dashboard" : "/register"}>
                {isLoggedIn ? "Go to Dashboard" : "Get started free"}
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 px-6 py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 text-sm text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} OnboardFlow. Built for agencies and freelancers.</p>
          <div className="flex gap-4">
            <Link href="/login" className="hover:text-white">Sign in</Link>
            <Link href="/register" className="hover:text-white">Get started</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-6">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-white/5">{icon}</div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p>
    </div>
  );
}

function PriceItem({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <CheckCircle2 className="size-4 text-indigo-300" />
      <span>{children}</span>
    </div>
  );
}
