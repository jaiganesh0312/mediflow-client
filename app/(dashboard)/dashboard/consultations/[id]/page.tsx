"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RoleGuard } from "@/components/role-guard";
import { useAuthStore } from "@/lib/stores/auth-store";
import api from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import type { Consultation } from "@/lib/types";

const VITAL_LABELS: Record<string, string> = {
  bp: "Blood pressure", pulse: "Pulse", temp: "Temperature", spo2: "SpO2", weight: "Weight", height: "Height",
};

const EMPTY = { medicineName: "", dosage: "", frequency: "", duration: "", instructions: "" };

const FIELDS = [
  { key: "medicineName", label: "Medicine", max: 200, placeholder: "Amoxicillin" },
  { key: "dosage", label: "Dosage", max: 100, placeholder: "500mg" },
  { key: "frequency", label: "Frequency", max: 200, placeholder: "3 times a day" },
  { key: "duration", label: "Duration", max: 100, placeholder: "7 days" },
  { key: "instructions", label: "Instructions (optional)", max: 500, placeholder: "After meals" },
] as const;

export default function ConsultationDetailPage() {
  return (
    <RoleGuard allowedRoles={["DOCTOR", "ADMIN"]}>
      <ConsultationDetail />
    </RoleGuard>
  );
}

function ConsultationDetail() {
  const { id } = useParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);
  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [failed, setFailed] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    api.get<{ data: Consultation }>(`/consultations/${id}`)
      .then((res) => setConsultation(res.data.data))
      .catch(() => setFailed(true));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function addMedicine(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/prescriptions", { consultationId: id, ...form, instructions: form.instructions.trim() || undefined });
      toast.success("Medicine added");
      setForm(EMPTY);
      load();
    } catch (error) {
      toast.error(errorMessage(error, "Failed to add medicine"));
    } finally {
      setSaving(false);
    }
  }

  if (failed) return <p className="text-muted-foreground">Consultation not found.</p>;
  if (!consultation) return <p className="text-muted-foreground">Loading…</p>;

  const canPrescribe = user?.role === "ADMIN" || user?.id === consultation.userId;
  const vitals = Object.entries(consultation.vitals ?? {});

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{consultation.diagnosis || "General consultation"}</h1>
        <p className="text-muted-foreground">
          <Link href={`/dashboard/patients/${consultation.patientId}`} className="text-primary hover:underline">{consultation.patient?.name}</Link>
          {" "}seen by {consultation.user?.name} on {format(new Date(consultation.createdAt), "dd MMM yyyy")}
        </p>
      </div>

      <Card>
        <CardContent className="space-y-4 p-6 text-sm">
          {consultation.symptoms.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {consultation.symptoms.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}
            </div>
          )}
          {vitals.length > 0 && (
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {vitals.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-muted-foreground">{VITAL_LABELS[k] ?? k}</dt>
                  <dd className="font-medium">{String(v)}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="whitespace-pre-wrap">{consultation.notes || "No notes recorded."}</p>
          {consultation.followUpDate && <p>Follow-up on {format(new Date(consultation.followUpDate), "dd MMM yyyy")}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Prescription</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {consultation.prescriptions?.length ? (
            <ul className="space-y-2">
              {consultation.prescriptions.map((p) => (
                <li key={p.id} className="rounded-lg border p-3 text-sm">
                  <p className="font-medium">{p.medicineName} {p.dosage}</p>
                  <p className="text-muted-foreground">{p.frequency} for {p.duration}</p>
                  {p.instructions && <p className="text-muted-foreground">{p.instructions}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No medicines prescribed.</p>
          )}
          {canPrescribe && (
            <form onSubmit={addMedicine} className="space-y-3 border-t pt-4">
              <p className="text-sm text-muted-foreground">Check each entry before adding it. It can&apos;t be edited or removed.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {FIELDS.map((f) => (
                  <div key={f.key} className="space-y-1">
                    <Label htmlFor={f.key}>{f.label}</Label>
                    <Input id={f.key} maxLength={f.max} placeholder={f.placeholder} required={f.key !== "instructions"}
                      value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                  </div>
                ))}
              </div>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add medicine
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
