"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Droplets,
  Calendar,
  ClipboardList,
  Pill,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { format } from "date-fns";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import api from "@/lib/api";
import { useAuthStore } from "@/lib/stores/auth-store";
import type { Patient, Consultation, Appointment } from "@/lib/types";

export default function PatientDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { hasRole } = useAuthStore();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const patientRes = await api.get<{ data: Patient }>(`/patients/${id}`);
        setPatient(patientRes.data.data);

        // Try to fetch appointments for this patient
        try {
          const aptsRes = await api.get<{ data: Appointment[] }>("/appointments");
          setAppointments(
            (aptsRes.data.data ?? []).filter((a) => a.patientId === id)
          );
        } catch {
          // Appointments might require auth
        }

        // Try to fetch consultations
        try {
          const consultsRes = await api.get<{ data: Consultation[] }>(
            `/consultations/patient/${id}/history`
          );
          setConsultations(consultsRes.data.data ?? []);
        } catch {
          // Might require auth
        }
      } catch {
        toast.error("Failed to load patient");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Skeleton className="h-8 w-48" />
        <Card>
          <CardContent className="p-6">
            <div className="flex gap-6">
              <Skeleton className="h-20 w-20 rounded-full" />
              <div className="space-y-3 flex-1">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-muted-foreground">Patient not found</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/dashboard/patients">Back to Patients</Link>
        </Button>
      </div>
    );
  }

  const initials = patient.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6 animate-fade-in">
      <Button asChild variant="ghost" size="sm">
        <Link href="/dashboard/patients">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Patients
        </Link>
      </Button>

      {/* Profile Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="bg-chart-4/10 text-2xl font-bold text-chart-4">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-center sm:text-left">
              <h1 className="text-2xl font-bold">{patient.name}</h1>
              <div className="mt-1 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                {patient.gender && (
                  <Badge variant="outline">{patient.gender}</Badge>
                )}
                {patient.bloodGroup && (
                  <Badge variant="outline" className="text-chart-5">
                    <Droplets className="mr-1 h-3 w-3" />
                    {patient.bloodGroup}
                  </Badge>
                )}
              </div>
              <Separator className="my-4" />
              <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-4 w-4" /> {patient.phone}
                </div>
                {patient.email && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" /> {patient.email}
                  </div>
                )}
                {patient.address && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" /> {patient.address}
                  </div>
                )}
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" /> Registered{" "}
                  {format(new Date(patient.createdAt), "dd MMM yyyy")}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* History Tabs */}
      <Tabs defaultValue="consultations">
        <TabsList>
          <TabsTrigger value="consultations">
            <ClipboardList className="mr-1.5 h-4 w-4" />
            Consultations ({consultations.length})
          </TabsTrigger>
          <TabsTrigger value="appointments">
            <Calendar className="mr-1.5 h-4 w-4" />
            Appointments ({appointments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="consultations" className="mt-4">
          {consultations.length > 0 ? (
            <div className="space-y-3">
              {consultations.map((consult) => (
                <Card key={consult.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">
                          {hasRole("DOCTOR", "ADMIN") ? (
                            <Link href={`/dashboard/consultations/${consult.id}`} className="hover:underline">
                              {consult.diagnosis ?? "General consultation"}
                            </Link>
                          ) : (consult.diagnosis ?? "General consultation")}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Dr. {consult.user?.name ?? "—"} •{" "}
                          {format(new Date(consult.createdAt), "dd MMM yyyy")}
                        </p>
                        {consult.symptoms.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {consult.symptoms.map((s) => (
                              <Badge key={s} variant="secondary" className="text-xs">
                                {s}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      {consult.prescriptions && consult.prescriptions.length > 0 && (
                        <Badge variant="outline" className="shrink-0">
                          <Pill className="mr-1 h-3 w-3" />
                          {consult.prescriptions.length} meds
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center py-8">
                <ClipboardList className="mb-2 h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">
                  No consultation history
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="appointments" className="mt-4">
          {appointments.length > 0 ? (
            <div className="space-y-3">
              {appointments.map((apt) => (
                <Card key={apt.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <p className="font-medium">
                        Dr. {apt.user?.name ?? "—"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(apt.date), "dd MMM yyyy")} •{" "}
                        {apt.startTime} - {apt.endTime}
                      </p>
                    </div>
                    <Badge
                      variant={
                        apt.status === "BOOKED"
                          ? "default"
                          : apt.status === "COMPLETED"
                          ? "secondary"
                          : "destructive"
                      }
                    >
                      {apt.status}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center py-8">
                <Calendar className="mb-2 h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">
                  No appointment history
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
