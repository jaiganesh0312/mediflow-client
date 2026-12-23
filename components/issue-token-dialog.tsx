"use client";

import { useState } from "react";
import { Loader2, Ticket } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { DoctorSelect } from "@/components/doctor-select";
import { PatientPicker } from "@/components/patient-picker";
import api from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import type { Patient, Token, User } from "@/lib/types";

interface Props {
  doctors: User[];
  defaultDoctorId: string;
  onIssued: (doctorId: string) => void;
}

export function IssueTokenDialog({ doctors, defaultDoctorId, onIssued }: Props) {
  const [open, setOpen] = useState(false);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [doctorId, setDoctorId] = useState("");
  const [emergency, setEmergency] = useState(false);
  const [saving, setSaving] = useState(false);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) {
      setPatient(null);
      setEmergency(false);
      setDoctorId(defaultDoctorId);
    }
  }

  async function issue() {
    if (!patient || !doctorId) return;
    setSaving(true);
    try {
      const res = await api.post<{ data: Token }>("/tokens", { patientId: patient.id, userId: doctorId, isEmergency: emergency });
      toast.success(`Token ${res.data.data.tokenNumber} issued to ${patient.name}`);
      setOpen(false);
      onIssued(doctorId);
    } catch (error) {
      toast.error(errorMessage(error, "Failed to issue token"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button><Ticket className="mr-2 h-4 w-4" /> Issue token</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Issue token</DialogTitle>
          <DialogDescription>Add a walk-in patient to today&apos;s queue.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Patient</Label>
            <PatientPicker value={patient} onChange={setPatient} />
          </div>
          <div className="space-y-2">
            <Label>Doctor</Label>
            <DoctorSelect doctors={doctors} value={doctorId} onChange={setDoctorId} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-destructive" checked={emergency} onChange={(e) => setEmergency(e.target.checked)} />
            Emergency (goes to the front of the queue)
          </label>
          <Button className="w-full" onClick={issue} disabled={!patient || !doctorId || saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Issue token
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
