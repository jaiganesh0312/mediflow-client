"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarCheck,
  ListOrdered,
  Users,
  Stethoscope,
  Activity,
  Clock,
  ArrowUpRight,
  ClipboardList,
  BarChart3,
} from "lucide-react";
import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/lib/stores/auth-store";
import api from "@/lib/api";
import { useSocket } from "@/hooks/use-socket";
import { clinicDate } from "@/lib/clinic-time";
import type { Appointment, User, StatsData } from "@/lib/types";

export default function DashboardPage() {
  const { user, hasRole } = useAuthStore();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [recentAppointments, setRecentAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  const { onEvent } = useSocket();

  const fetchData = useCallback(async () => {
      try {
        const [doctors, patients, appointments] = await Promise.all([
          // /users defaults to role=DOCTOR
          api.get<{ data: User[] }>("/users"),
          api.get<{ data: unknown[] }>("/patients"),
          api.get<{ data: Appointment[] }>("/appointments", {
            params: { date: clinicDate() },
          }),
        ]);

        setStats({
          totalDoctors: doctors.data.data?.length ?? 0,
          totalPatients: patients.data.data?.length ?? 0,
          todayAppointments: appointments.data.data?.length ?? 0,
          activeQueue: 0,
        });
        setRecentAppointments((appointments.data.data ?? []).slice(0, 5));
      } catch {
        setStats({ totalDoctors: 0, totalPatients: 0, todayAppointments: 0, activeQueue: 0 });
      } finally {
        setLoading(false);
      }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Refresh when appointments or tokens change elsewhere
  useEffect(() => {
    const events = ["appointment:booked", "appointment:cancelled", "token:issued", "token:completed"];
    const cleanups = events.map((e) => onEvent(e, () => fetchData()));
    return () => cleanups.forEach((fn) => fn());
  }, [onEvent, fetchData]);

  const statCards = [
    {
      title: "Today's Appointments",
      value: stats?.todayAppointments ?? 0,
      icon: CalendarCheck,
      href: "/dashboard/appointments",
      color: "text-chart-1",
      bg: "bg-chart-1/10",
    },
    {
      title: "Active Queue",
      value: stats?.activeQueue ?? 0,
      icon: ListOrdered,
      href: "/dashboard/queue",
      color: "text-chart-2",
      bg: "bg-chart-2/10",
    },
    {
      title: "Total Patients",
      value: stats?.totalPatients ?? 0,
      icon: Users,
      href: "/dashboard/patients",
      color: "text-chart-4",
      bg: "bg-chart-4/10",
    },
    {
      title: "Active Doctors",
      value: stats?.totalDoctors ?? 0,
      icon: Stethoscope,
      href: "/dashboard/doctors",
      color: "text-chart-5",
      bg: "bg-chart-5/10",
    },
  ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {getGreeting()}, {user?.name?.split(" ")[0] ?? "User"} 👋
        </h1>
        <p className="text-muted-foreground">
          Here&apos;s what&apos;s happening at your clinic today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <Link key={card.title} href={card.href}>
            <Card className="group cursor-pointer transition-all hover:shadow-md hover:border-primary/20">
              <CardContent className="p-5">
                {loading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-16" />
                  </div>
                ) : (
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{card.title}</p>
                      <p className="mt-1 text-3xl font-bold">{card.value}</p>
                    </div>
                    <div className={`rounded-lg p-2.5 ${card.bg}`}>
                      <card.icon className={`h-5 w-5 ${card.color}`} />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Actions + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Activity className="h-5 w-5 text-primary" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {/* Receptionist & Admin: Book Appointment */}
              {hasRole("RECEPTIONIST", "ADMIN") && (
                <Button asChild variant="outline" className="justify-start h-auto py-3">
                  <Link href="/dashboard/appointments">
                    <CalendarCheck className="mr-2 h-4 w-4 text-chart-1" />
                    <div className="text-left">
                      <p className="text-sm font-medium">Book Appointment</p>
                      <p className="text-xs text-muted-foreground">Schedule a new visit</p>
                    </div>
                  </Link>
                </Button>
              )}
              {/* Receptionist & Admin: Register Patient */}
              {hasRole("RECEPTIONIST", "ADMIN") && (
                <Button asChild variant="outline" className="justify-start h-auto py-3">
                  <Link href="/dashboard/patients">
                    <Users className="mr-2 h-4 w-4 text-chart-4" />
                    <div className="text-left">
                      <p className="text-sm font-medium">Register Patient</p>
                      <p className="text-xs text-muted-foreground">Add a new patient</p>
                    </div>
                  </Link>
                </Button>
              )}
              {/* All roles: Token Queue */}
              <Button asChild variant="outline" className="justify-start h-auto py-3">
                <Link href="/dashboard/queue">
                  <ListOrdered className="mr-2 h-4 w-4 text-chart-2" />
                  <div className="text-left">
                    <p className="text-sm font-medium">Token Queue</p>
                    <p className="text-xs text-muted-foreground">Manage walk-in queue</p>
                  </div>
                </Link>
              </Button>
              {/* Doctor: own schedule */}
              {user?.role === "DOCTOR" && (
                <Button asChild variant="outline" className="justify-start h-auto py-3">
                  <Link href={`/dashboard/doctors/${user.id}`}>
                    <CalendarCheck className="mr-2 h-4 w-4 text-chart-1" />
                    <div className="text-left">
                      <p className="text-sm font-medium">My Schedule</p>
                      <p className="text-xs text-muted-foreground">Set your working hours</p>
                    </div>
                  </Link>
                </Button>
              )}
              {/* All roles: View Doctors */}
              <Button asChild variant="outline" className="justify-start h-auto py-3">
                <Link href="/dashboard/doctors">
                  <Stethoscope className="mr-2 h-4 w-4 text-chart-5" />
                  <div className="text-left">
                    <p className="text-sm font-medium">View Doctors</p>
                    <p className="text-xs text-muted-foreground">Browse all doctors</p>
                  </div>
                </Link>
              </Button>
              {/* Doctor & Admin: Consultations */}
              {hasRole("DOCTOR", "ADMIN") && (
                <Button asChild variant="outline" className="justify-start h-auto py-3">
                  <Link href="/dashboard/consultations">
                    <ClipboardList className="mr-2 h-4 w-4 text-chart-3" />
                    <div className="text-left">
                      <p className="text-sm font-medium">Consultations</p>
                      <p className="text-xs text-muted-foreground">View records and prescriptions</p>
                    </div>
                  </Link>
                </Button>
              )}
              {/* Doctor & Admin: Analytics */}
              {hasRole("DOCTOR", "ADMIN") && (
                <Button asChild variant="outline" className="justify-start h-auto py-3">
                  <Link href="/dashboard/analytics">
                    <BarChart3 className="mr-2 h-4 w-4 text-chart-1" />
                    <div className="text-left">
                      <p className="text-sm font-medium">Analytics</p>
                      <p className="text-xs text-muted-foreground">View clinic insights</p>
                    </div>
                  </Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Appointments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5 text-primary" />
              Today&apos;s Appointments
            </CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/appointments">
                View all
                <ArrowUpRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-lg" />
                    <div className="space-y-1.5 flex-1">
                      <Skeleton className="h-3.5 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-5 w-16" />
                  </div>
                ))}
              </div>
            ) : recentAppointments.length > 0 ? (
              <div className="space-y-3">
                {recentAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="flex items-center justify-between rounded-lg border border-border/50 p-3 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <CalendarCheck className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {apt.patient?.name ?? "Patient"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {apt.startTime} - {apt.endTime}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={
                        apt.status === "BOOKED"
                          ? "default"
                          : apt.status === "COMPLETED"
                          ? "secondary"
                          : "destructive"
                      }
                      className="text-xs"
                    >
                      {apt.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <CalendarCheck className="mb-2 h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">
                  No appointments scheduled for today
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
