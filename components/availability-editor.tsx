"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import api from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import type { DayOfWeek, UserAvailability } from "@/lib/types";

const DAYS: DayOfWeek[] = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
const label = (d: string) => d.charAt(0) + d.slice(1).toLowerCase();

interface Props {
  doctorId: string;
  availability: UserAvailability[];
  onSaved: () => void;
}

export function AvailabilityEditor({ doctorId, availability, onSaved }: Props) {
  const hours = (d: DayOfWeek) => {
    const a = availability.find((x) => x.dayOfWeek === d);
    return { startTime: a?.startTime ?? "09:00", endTime: a?.endTime ?? "17:00", slot: String(a?.slotDurationMin ?? 15) };
  };
  const [day, setDay] = useState<DayOfWeek>("MONDAY");
  const [form, setForm] = useState(() => hours("MONDAY"));
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (form.startTime >= form.endTime) return void toast.error("Start time must be before end time");
    setSaving(true);
    try {
      await api.post(`/users/${doctorId}/availability`, {
        dayOfWeek: day, startTime: form.startTime, endTime: form.endTime, slotDurationMin: Number(form.slot),
      });
      toast.success(`${label(day)} hours saved`);
      onSaved();
    } catch (error) {
      toast.error(errorMessage(error, "Failed to save hours"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="mt-4 space-y-3 border-t pt-4">
      <p className="text-sm font-medium">Set hours for a day</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label>Day</Label>
          <Select value={day} onValueChange={(v) => { setDay(v as DayOfWeek); setForm(hours(v as DayOfWeek)); }}>
            <SelectTrigger className="w-full" aria-label="Day"><SelectValue /></SelectTrigger>
            <SelectContent>{DAYS.map((d) => <SelectItem key={d} value={d}>{label(d)}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="slot-min">Slot length (min)</Label>
          <Input id="slot-min" type="number" min={5} max={120} required value={form.slot} onChange={(e) => setForm({ ...form, slot: e.target.value })} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="start">Start</Label>
          <Input id="start" type="time" required value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="end">End</Label>
          <Input id="end" type="time" required value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
        </div>
      </div>
      <Button type="submit" size="sm" disabled={saving}>
        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Save hours
      </Button>
    </form>
  );
}
