"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RoleGuard } from "@/components/role-guard";
import api from "@/lib/api";
import { clinicDate } from "@/lib/clinic-time";
import { errorMessage } from "@/lib/errors";
import type { Consultation, Patient } from "@/lib/types";

const VITALS = [
  { key: "bp", label: "Blood pressure", placeholder: "120/80" },
  { key: "pulse", label: "Pulse (bpm)" },
  { key: "temp", label: "Temperature (°F)" },
  { key: "spo2", label: "SpO2 (%)" },
  { key: "weight", label: "Weight (kg)" },
  { key: "height", label: "Height (cm)" },
] as const;

export default function NewConsultationPage() {
  return (
    <RoleGuard allowedRoles={["DOCTOR", "ADMIN"]}>
      <Suspense>
        <NewConsultation />
      </Suspense>
    </RoleGuard>
  );
}

function NewConsultation() {
  const router = useRouter();
  const query = useSearchParams();
  const patientId = query.get("patientId");
  const userId = query.get("userId");
  const tokenId = query.get("tokenId") ?? undefined;
  const appointmentId = query.get("appointmentId") ?? undefined;
  const [patient, setPatient] = useState<Patient | null>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [vitals, setVitals] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ symptoms: "", diagnosis: "", notes: "", followUpDate: "" });
  const valid = !!patientId && !!userId && !!(tokenId || appointmentId);

  useEffect(() => {
    if (!valid) return;
    async function load() {
      try {
        // A visit can hold only one consultation: open it if it already exists
        const [p, list] = await Promise.all([
          api.get<{ data: Patient }>(`/patients/${patientId}`),
          api.get<{ data: Consultation[] }>("/consultations", { params: { patientId, userId, limit: 100 } }),
        ]);
        const existing = list.data.data.find((c) =>
          tokenId ? c.tokenId === tokenId : c.appointmentId === appointmentId
        );
        if (existing) return router.replace(`/dashboard/consultations/${existing.id}`);
        setPatient(p.data.data);
        setReady(true);
      } catch (error) {
        toast.error(errorMessage(error, "Failed to load the visit"));
      }
    }
    load();
  }, [valid, patientId, userId, tokenId, appointmentId, router]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const filled = Object.entries(vitals).filter(([, v]) => v.trim());
    const symptoms = [...new Set(form.symptoms.split(",").map((s) => s.trim()).filter(Boolean))];
    try {
      const res = await api.post<{ data: Consultation }>("/consultations", {
        patientId, userId, tokenId, appointmentId, symptoms,
        diagnosis: form.diagnosis.trim() || undefined,
        notes: form.notes.trim() || undefined,
        followUpDate: form.followUpDate || undefined,
        vitals: filled.length
          ? Object.fromEntries(filled.map(([k, v]) => [k, k === "bp" ? v.trim() : Number(v)]))
          : undefined,
      });
      toast.success("Consultation saved");
      router.replace(`/dashboard/consultations/${res.data.data.id}`);
    } catch (error) {
      toast.error(errorMessage(error, "Failed to save consultation"));
      setSaving(false);
    }
  }

  if (!valid) return <p className="text-muted-foreground">Start a consultation from the token queue or an appointment.</p>;
  if (!ready) return <p className="text-muted-foreground">Loading…</p>;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">New consultation</h1>
        <p className="text-muted-foreground">{patient?.name}. A saved consultation can&apos;t be edited.</p>
      </div>
      <Card>
        <CardContent className="p-6">
          <form onSubmit={save} className="space-y-5">
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-medium">Vitals</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {VITALS.map((v) => (
                  <div key={v.key} className="space-y-1">
                    <Label htmlFor={v.key}>{v.label}</Label>
                    <Input id={v.key} type={v.key === "bp" ? "text" : "number"} step="any" min={0}
                      placeholder={"placeholder" in v ? v.placeholder : undefined}
                      value={vitals[v.key] ?? ""} onChange={(e) => setVitals({ ...vitals, [v.key]: e.target.value })} />
                  </div>
                ))}
              </div>
            </fieldset>
            <div className="space-y-1">
              <Label htmlFor="symptoms">Symptoms (separate with commas)</Label>
              <Input id="symptoms" value={form.symptoms} onChange={set("symptoms")} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="diagnosis">Diagnosis</Label>
              <Input id="diagnosis" maxLength={500} value={form.diagnosis} onChange={set("diagnosis")} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" rows={4} maxLength={2000} value={form.notes} onChange={set("notes")} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="follow-up">Follow-up date</Label>
              <Input id="follow-up" type="date" min={clinicDate()} value={form.followUpDate} onChange={set("followUpDate")} className="sm:w-56" />
            </div>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save consultation
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
