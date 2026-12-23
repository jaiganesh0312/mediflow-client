"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { User } from "@/lib/types";

export function DoctorSelect({ doctors, value, onChange }: { doctors: User[]; value: string; onChange: (id: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full" aria-label="Doctor"><SelectValue placeholder="Select doctor" /></SelectTrigger>
      <SelectContent>
        {doctors.map((d) => (
          <SelectItem key={d.id} value={d.id}>{d.name} — {d.specialization ?? "General"}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
