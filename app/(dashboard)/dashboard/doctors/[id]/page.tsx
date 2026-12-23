"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  DoorOpen,
  Clock,
  Calendar,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { format } from "date-fns";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import api from "@/lib/api";
import { AvailabilityEditor } from "@/components/availability-editor";
import { useAuthStore } from "@/lib/stores/auth-store";
import type { User, UserAvailability, Slot, SlotsResponse } from "@/lib/types";

export default function DoctorDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const user = useAuthStore((s) => s.user);
  const canEdit = user?.role === "ADMIN" || user?.id === id;
  const [doctor, setDoctor] = useState<User | null>(null);
  const [availability, setAvailability] = useState<UserAvailability[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotDate, setSlotDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);

  useEffect(() => {
    async function fetchDoctor() {
      try {
        const [docRes, availRes] = await Promise.all([
          api.get<{ data: User }>(`/users/${id}`),
          api.get<{ data: UserAvailability[] }>(`/users/${id}/availability`),
        ]);
        setDoctor(docRes.data.data);
        setAvailability(availRes.data.data ?? []);
      } catch {
        toast.error("Failed to load doctor");
      } finally {
        setLoading(false);
      }
    }
    fetchDoctor();
  }, [id]);

  async function fetchSlots(date: string) {
    setSlotsLoading(true);
    try {
      const res = await api.get<{ data: SlotsResponse }>(`/users/${id}/slots`, {
        params: { date },
      });
      setSlots(res.data.data.slots);
    } catch {
      setSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  }

  useEffect(() => {
    if (slotDate) fetchSlots(slotDate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slotDate, id]);

  async function refreshSchedule() {
    const res = await api.get<{ data: UserAvailability[] }>(`/users/${id}/availability`);
    setAvailability(res.data.data);
    if (slotDate) fetchSlots(slotDate);
  }

  const dayOrder = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];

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
                <Skeleton className="h-4 w-40" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-muted-foreground">Doctor not found</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/dashboard/doctors">Back to Doctors</Link>
        </Button>
      </div>
    );
  }

  const initials = doctor.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6 animate-fade-in">
      <Button asChild variant="ghost" size="sm">
        <Link href="/dashboard/doctors">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Doctors
        </Link>
      </Button>

      {/* Profile Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="bg-primary/10 text-2xl font-bold text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-col items-center gap-2 sm:flex-row">
                <h1 className="text-2xl font-bold">{doctor.name}</h1>
                <Badge variant={doctor.isActive ? "default" : "secondary"}>
                  {doctor.isActive ? "Active" : "Inactive"}
                </Badge>
                <Badge variant="outline">{doctor.role}</Badge>
              </div>
              <p className="mt-1 text-muted-foreground">
                {doctor.specialization ?? "General Practice"}
              </p>
              <Separator className="my-4" />
              <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-4 w-4" /> {doctor.email}
                </div>
                {doctor.phone && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4" /> {doctor.phone}
                  </div>
                )}
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Building2 className="h-4 w-4" /> {doctor.department?.name ?? "—"}
                </div>
                {doctor.roomNumber && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <DoorOpen className="h-4 w-4" /> Room {doctor.roomNumber}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Weekly Availability */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5 text-primary" />
              Weekly Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            {availability.length > 0 ? (
              <div className="space-y-2">
                {dayOrder.map((day) => {
                  const avail = availability.find((a) => a.dayOfWeek === day);
                  return (
                    <div
                      key={day}
                      className="flex items-center justify-between rounded-lg border border-border/50 px-4 py-2.5"
                    >
                      <span className="text-sm font-medium capitalize">
                        {day.charAt(0) + day.slice(1).toLowerCase()}
                      </span>
                      {avail && avail.isActive ? (
                        <div className="flex items-center gap-2 text-sm">
                          <Badge variant="outline" className="font-mono text-xs">
                            {avail.startTime} – {avail.endTime}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {avail.slotDurationMin}min slots
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">Unavailable</span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No availability set
              </p>
            )}
            {canEdit && doctor.role === "DOCTOR" && (
              <AvailabilityEditor doctorId={id} availability={availability} onSaved={refreshSchedule} />
            )}
          </CardContent>
        </Card>

        {/* Available Slots */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="h-5 w-5 text-primary" />
              Available Slots
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              type="date"
              value={slotDate}
              onChange={(e) => setSlotDate(e.target.value)}
              className="mb-4"
            />
            {slotsLoading ? (
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className="h-9 rounded-md" />
                ))}
              </div>
            ) : slots.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {slots.map((slot) => (
                  <Badge
                    key={slot.startTime}
                    variant="outline"
                    title={slot.available ? "Available" : "Booked"}
                    className={`justify-center py-2 text-xs font-mono ${slot.available ? "" : "text-muted-foreground line-through opacity-50"}`}
                  >
                    {slot.startTime}
                    {!slot.available && <span className="sr-only"> booked</span>}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No slots available for this date
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
