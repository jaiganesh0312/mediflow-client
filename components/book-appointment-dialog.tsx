"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DoctorSelect } from "@/components/doctor-select";
import { PatientPicker } from "@/components/patient-picker";
import api from "@/lib/api";
import { clinicDate, clinicTime } from "@/lib/clinic-time";
import { errorMessage } from "@/lib/errors";
import type { Patient, Slot, SlotsResponse, User } from "@/lib/types";

export function BookAppointmentDialog({ doctors, onBooked }: { doctors: User[]; onBooked: () => void }) {
  const [open, setOpen] = useState(false);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState<Slot | null>(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [version, setVersion] = useState(0); // bumped to reload slots
  const [loaded, setLoaded] = useState<{ key: string; slots: Slot[]; error?: string } | null>(null);

  // Results are tagged with the request they answer, so stale slots are never shown
  const key = open && doctorId && date ? `${doctorId}|${date}|${version}` : "";

  useEffect(() => {
    if (!key) return;
    const [id, day] = key.split("|");
    api.get<{ data: SlotsResponse }>(`/users/${id}/slots`, { params: { date: day } })
      .then((res) => {
        // The server lists today's earlier slots too
        const open = res.data.data.slots.filter(
          (s) => s.available && (day > clinicDate() || s.startTime > clinicTime())
        );
        setLoaded({ key, slots: open });
      })
      .catch((e) => setLoaded({ key, slots: [], error: errorMessage(e, "Could not load slots") }));
  }, [key]);

  const current = loaded?.key === key ? loaded : null;

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) {
      setPatient(null); setDoctorId(""); setDate(""); setSlot(null); setNotes("");
      setVersion((v) => v + 1);
    }
  }

  async function book() {
    if (!patient || !slot) return;
    setSaving(true);
    try {
      await api.post("/appointments", {
        patientId: patient.id, userId: doctorId, date,
        startTime: slot.startTime, endTime: slot.endTime,
        notes: notes.trim() || undefined,
      });
      toast.success("Appointment booked");
      setOpen(false);
      onBooked();
    } catch (error) {
      toast.error(errorMessage(error, "Failed to book"));
      setSlot(null);
      setVersion((v) => v + 1);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button id="book-appointment-btn"><Plus className="mr-2 h-4 w-4" /> Book Appointment</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader><DialogTitle>Book Appointment</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Patient</Label>
            <PatientPicker value={patient} onChange={setPatient} />
          </div>
          <div className="space-y-2">
            <Label>Doctor</Label>
            <DoctorSelect doctors={doctors} value={doctorId} onChange={(id) => { setDoctorId(id); setSlot(null); }} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="apt-date">Date</Label>
            <Input id="apt-date" type="date" min={clinicDate()} value={date} onChange={(e) => { setDate(e.target.value); setSlot(null); }} />
          </div>
          <div className="space-y-2">
            <Label>Time</Label>
            {!key ? (
              <p className="text-sm text-muted-foreground">Choose a doctor and date to see free slots.</p>
            ) : !current ? (
              <p className="text-sm text-muted-foreground">Loading slots…</p>
            ) : current.slots.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {current.error ?? "No free slots on this date."}{" "}
                <Link href={`/dashboard/doctors/${doctorId}`} className="text-primary hover:underline">View the doctor&apos;s schedule</Link>
              </p>
            ) : (
              <div className="grid max-h-40 grid-cols-4 gap-2 overflow-y-auto">
                {current.slots.map((s) => (
                  <Button key={s.startTime} type="button" size="sm" aria-pressed={slot?.startTime === s.startTime}
                    variant={slot?.startTime === s.startTime ? "default" : "outline"} onClick={() => setSlot(s)}>
                    {s.startTime}
                  </Button>
                ))}
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="apt-notes">Notes (optional)</Label>
            <Input id="apt-notes" maxLength={1000} placeholder="Reason for visit" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <Button className="w-full" onClick={book} disabled={!patient || !slot || saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Book Appointment
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
