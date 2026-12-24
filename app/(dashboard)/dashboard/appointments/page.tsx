"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck,
  XCircle,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import api from "@/lib/api";
import { useSocket } from "@/hooks/use-socket";
import { BookAppointmentDialog } from "@/components/book-appointment-dialog";
import { useAuthStore } from "@/lib/stores/auth-store";
import { clinicDate } from "@/lib/clinic-time";
import { errorMessage } from "@/lib/errors";
import type { Appointment, User } from "@/lib/types";

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const { user, hasRole } = useAuthStore();
  const isDoctor = user?.role === "DOCTOR";
  const [mineOnly, setMineOnly] = useState(true);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterDate, setFilterDate] = useState("");

  async function fetchData() {
    try {
      const params: Record<string, string> = {};
      if (filterStatus !== "all") params.status = filterStatus;
      if (filterDate) params.date = filterDate;
      if (isDoctor && mineOnly) params.userId = user.id;
      const [aptsRes, docsRes] = await Promise.all([
        api.get<{ data: Appointment[] }>("/appointments", { params }),
        api.get<{ data: User[] }>("/users", { params: { limit: 100 } }),
      ]);
      setAppointments(aptsRes.data.data ?? []);
      setUsers(docsRes.data.data ?? []);
    } catch {
      toast.error("Failed to load appointments");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchData(); }, [filterStatus, filterDate, mineOnly]);

  const { onEvent } = useSocket();
  useEffect(() => {
    const cleanups = ["appointment:booked", "appointment:cancelled"].map((e) => onEvent(e, () => fetchData()));
    return () => cleanups.forEach((fn) => fn());
  }, [onEvent, filterStatus, filterDate, mineOnly]);

  async function cancelAppointment(id: string) {
    try {
      await api.patch(`/appointments/${id}/cancel`);
      toast.success("Appointment cancelled");
      fetchData();
    } catch (error) {
      toast.error(errorMessage(error, "Failed to cancel"));
    }
  }

  async function completeAppointment(id: string) {
    try {
      await api.patch(`/appointments/${id}/complete`);
      toast.success("Appointment completed");
      fetchData();
    } catch (error) {
      toast.error(errorMessage(error, "Failed to complete"));
    }
  }

  const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    BOOKED: "default",
    COMPLETED: "secondary",
    CANCELLED: "destructive",
    NO_SHOW: "outline",
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Appointments</h1>
          <p className="text-muted-foreground">Book and manage appointments</p>
        </div>
        {hasRole("ADMIN", "RECEPTIONIST") && (
          <BookAppointmentDialog doctors={users} onBooked={fetchData} />
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        {isDoctor && (
          <Select value={mineOnly ? "mine" : "all"} onValueChange={(v) => setMineOnly(v === "mine")}>
            <SelectTrigger className="sm:w-48" aria-label="Whose appointments"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="mine">My appointments</SelectItem>
              <SelectItem value="all">All doctors</SelectItem>
            </SelectContent>
          </Select>
        )}
        <Input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="sm:w-48" placeholder="Filter by date" />
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="sm:w-48"><SelectValue placeholder="All Statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="BOOKED">Booked</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
            <SelectItem value="NO_SHOW">No Show</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">{[1, 2, 3, 4].map(i => <div key={i} className="flex gap-4"><Skeleton className="h-5 w-32" /><Skeleton className="h-5 w-32" /><Skeleton className="h-5 w-24" /><Skeleton className="h-5 w-20" /></div>)}</div>
          ) : appointments.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-20">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.map((apt) => (
                  <TableRow key={apt.id}>
                    <TableCell className="font-medium">{apt.patient?.name ?? "—"}</TableCell>
                    <TableCell>{apt.user?.name ?? "—"}</TableCell>
                    <TableCell>{format(new Date(apt.date), "dd MMM yyyy")}</TableCell>
                    <TableCell className="font-mono text-sm">{apt.startTime} – {apt.endTime}</TableCell>
                    <TableCell>
                      <Badge variant={statusColors[apt.status] ?? "outline"}>{apt.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {(user?.role === "ADMIN" || apt.userId === user?.id) && apt.status !== "CANCELLED" && apt.date.slice(0, 10) <= clinicDate() && (
                          <Button asChild variant="ghost" size="icon" title="Consultation notes">
                            <Link href={`/dashboard/consultations/new?appointmentId=${apt.id}&patientId=${apt.patientId}&userId=${apt.userId}`} aria-label="Consultation notes">
                              <ClipboardList className="h-4 w-4" />
                            </Link>
                          </Button>
                        )}
                        {apt.status === "BOOKED" && (user?.role === "ADMIN" || apt.userId === user?.id) && (
                          <Button variant="ghost" size="icon" onClick={() => completeAppointment(apt.id)} title="Mark completed" aria-label="Mark completed">
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          </Button>
                        )}
                        {apt.status === "BOOKED" && (!isDoctor || apt.userId === user?.id) && (
                          <Button variant="ghost" size="icon" onClick={() => cancelAppointment(apt.id)} title="Cancel">
                            <XCircle className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center py-12">
              <CalendarCheck className="mb-3 h-10 w-10 text-muted-foreground/50" />
              <p className="text-muted-foreground">No appointments found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
