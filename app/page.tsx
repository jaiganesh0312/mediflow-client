"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  ListOrdered,
  Shield,
  Sparkles,
  Stethoscope,
  UserCheck,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PublicFooter, PublicNavbar } from "@/components/public-shell";
import { useAuthStore } from "@/lib/stores/auth-store";

const features = [
  {
    icon: ListOrdered,
    title: "Live Token Queue",
    description:
      "Issue walk-in tokens, flag emergencies, and call or skip patients with instant WebSocket updates across reception and doctor screens.",
  },
  {
    icon: CalendarCheck,
    title: "Conflict-Free Scheduling",
    description:
      "Generate slots from each doctor's weekly hours with serializable booking checks so two patients never claim the same slot.",
  },
  {
    icon: ClipboardList,
    title: "Consultations & Prescriptions",
    description:
      "Record vitals, symptoms, diagnosis, follow-up dates, and structured prescriptions linked directly to tokens or appointments.",
  },
  {
    icon: Bell,
    title: "Real-Time Alerts & SMS",
    description:
      "Push per-user notifications in the browser and send automated patient SMS for bookings, cancellations, reminders, and called tokens.",
  },
  {
    icon: BarChart3,
    title: "Clinic Analytics",
    description:
      "Track average consultation times, doctor workload, peak clinic hours, and daily operational reports.",
  },
  {
    icon: Shield,
    title: "Role Access & Audit Trail",
    description:
      "Enforce strict permissions for admins, doctors, and receptionists with JWT-protected APIs, sockets, and audit logs.",
  },
];

const workflowSteps = [
  {
    step: "01",
    title: "Book or Walk In",
    description:
      "Receptionists register patients, book available slots, or issue numbered walk-in tokens with optional emergency priority.",
  },
  {
    step: "02",
    title: "Live Queue & Triage",
    description:
      "Queues stay synchronized in real time. Doctors call the next patient and receptionists receive instant room alerts.",
  },
  {
    step: "03",
    title: "Consult & Prescribe",
    description:
      "Doctors capture vitals, clinical notes, diagnosis, and prescriptions in one structured consultation record.",
  },
  {
    step: "04",
    title: "Complete & Review",
    description:
      "Tokens and appointments close cleanly, updating average wait-time metrics and the patient's longitudinal history.",
  },
];

const roles = [
  {
    icon: Shield,
    role: "Administrator",
    summary: "Configure clinic structure, staff access, and oversight.",
    capabilities: [
      "Manage departments, rooms, and staff accounts",
      "Control user access, password resets, and blocking",
      "Review clinic-wide analytics and audit logs",
    ],
  },
  {
    icon: Stethoscope,
    role: "Doctor",
    summary: "Run your daily queue and document patient care.",
    capabilities: [
      "Set weekly consultation hours and slot durations",
      "Call, complete, or skip tokens from your live queue",
      "Record consultations, vitals, and prescriptions",
    ],
  },
  {
    icon: UserCheck,
    role: "Receptionist",
    summary: "Keep the front desk moving smoothly all day.",
    capabilities: [
      "Register patients and verify contact details",
      "Book or cancel appointments against live slots",
      "Issue walk-in and emergency tokens at check-in",
    ],
  },
];

export default function HomePage() {
  const { isAuthenticated, user, hydrate } = useAuthStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const primaryHref = isAuthenticated ? "/dashboard" : "/login";
  const primaryLabel = isAuthenticated ? "Open Dashboard" : "Staff Sign In";

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      {/* Subtle ambient background glow matching AuthLayout */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -right-40 top-1/3 h-[26rem] w-[26rem] rounded-full bg-chart-2/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-[22rem] w-[22rem] rounded-full bg-chart-4/5 blur-3xl" />
      </div>

      {/* Top Navigation */}
      <PublicNavbar />

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 lg:pt-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7 animate-fade-in">
              <Badge
                variant="outline"
                className="border-primary/30 bg-primary/10 px-3 py-1 text-primary"
              >
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                Clinical Appointment & Patient Flow
              </Badge>

              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
                Coordinate queues, appointments, and consultations in real time.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                MediFlow connects your front desk, doctors, and administrators in one
                clinical workspace—eliminating double-bookings, surfacing live token
                status, and keeping every patient visit documented.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button asChild size="lg">
                  <Link href={primaryHref}>
                    {primaryLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <a href="#features">Explore Features</a>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  WebSocket Live Queue
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  Role-Based Access
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  Automated SMS & Reminders
                </span>
              </div>
            </div>

            {/* Live Operations Preview Card */}
            <div className="lg:col-span-5">
              <Card className="border-border/60 bg-card/80 shadow-2xl backdrop-blur-sm">
                <CardHeader className="border-b border-border/50 pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                      <CardTitle className="text-sm font-medium">
                        Live Clinic Snapshot
                      </CardTitle>
                    </div>
                    <Badge variant="secondary" className="font-mono text-[11px]">
                      Real-Time Sync
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 pt-5">
                  {/* Now Serving */}
                  <div className="rounded-lg border border-primary/30 bg-primary/10 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium uppercase tracking-wider text-primary">
                        Now Serving
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">
                        Room 104
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-baseline justify-between">
                      <span className="font-mono text-2xl font-bold text-foreground">
                        T-014
                      </span>
                      <span className="text-xs text-muted-foreground">
                        General Medicine
                      </span>
                    </div>
                  </div>

                  {/* Queue Items */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between rounded-md border border-border/50 bg-background/50 px-3 py-2.5 text-sm">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-semibold text-destructive">
                          T-015
                        </span>
                        <span className="text-muted-foreground">Priority Triage</span>
                      </div>
                      <Badge variant="destructive" className="text-[10px]">
                        EMERGENCY
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between rounded-md border border-border/50 bg-background/50 px-3 py-2.5 text-sm">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-semibold">T-016</span>
                        <span className="text-muted-foreground">Walk-In Check-In</span>
                      </div>
                      <Badge variant="outline" className="text-[10px]">
                        WAITING
                      </Badge>
                    </div>
                  </div>

                  {/* Bottom mini metrics */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="rounded-md border border-border/50 bg-background/40 p-3">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5 text-primary" />
                        Slot Duration
                      </div>
                      <p className="mt-1 font-mono text-sm font-semibold">15 min</p>
                    </div>
                    <div className="rounded-md border border-border/50 bg-background/40 p-3">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Activity className="h-3.5 w-3.5 text-primary" />
                        Vitals & Rx
                      </div>
                      <p className="mt-1 font-mono text-sm font-semibold">Integrated</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="border-t border-border/40 bg-card/20 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="outline" className="mb-3">
                Platform Capabilities
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Everything needed for daily clinic operations
              </h2>
              <p className="mt-3 text-muted-foreground">
                Built around real clinic workflows—from front-desk check-in to
                consultation records and operational reporting.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <Card
                  key={feature.title}
                  className="border-border/50 bg-card/70 transition-colors hover:border-primary/40"
                >
                  <CardHeader>
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <feature.icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Workflow Section */}
        <section id="workflow" className="border-t border-border/40 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="outline" className="mb-3">
                Patient Journey
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                From check-in to completed consultation
              </h2>
              <p className="mt-3 text-muted-foreground">
                A unified flow keeps receptionists and doctors aligned at every step.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {workflowSteps.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-border/50 bg-card/50 p-6"
                >
                  <span className="font-mono text-xs font-semibold text-primary">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-2 text-base font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Roles Section */}
        <section id="roles" className="border-t border-border/40 bg-card/20 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="outline" className="mb-3">
                <Users className="mr-1.5 h-3.5 w-3.5" />
                Role-Based Workspace
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Tailored tools for every team member
              </h2>
              <p className="mt-3 text-muted-foreground">
                Each staff account sees only the routes, actions, and patient records
                appropriate to its role.
              </p>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {roles.map((r) => (
                <Card key={r.role} className="border-border/50 bg-card/70">
                  <CardHeader>
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <r.icon className="h-5 w-5" />
                    </div>
                    <CardTitle>{r.role}</CardTitle>
                    <p className="text-sm text-muted-foreground">{r.summary}</p>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2.5 text-sm text-muted-foreground">
                      {r.capabilities.map((cap) => (
                        <li key={cap} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="border-t border-border/40 py-16">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <Card className="border-primary/30 bg-gradient-to-br from-primary/10 via-card to-card p-8 sm:p-10">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Ready to manage your clinic?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
                Sign in with your administrator, doctor, or receptionist account to
                access live queues, appointments, and patient records.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Button asChild size="lg">
                  <Link href={primaryHref}>
                    {primaryLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </Card>
          </div>
        </section>
      </main>

      {/* Footer */}
      <PublicFooter />
    </div>
  );
}
