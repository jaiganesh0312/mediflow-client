"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/lib/api";
import type { Patient } from "@/lib/types";

/** Searches on the server, so every patient is reachable, not only the first page. */
export function PatientPicker({ value, onChange }: { value: Patient | null; onChange: (p: Patient | null) => void }) {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<Patient[]>([]);
  const [status, setStatus] = useState("Searching…");

  useEffect(() => {
    let stale = false;
    const timer = setTimeout(() => {
      api.get<{ data: Patient[] }>("/patients", { params: { search: search || undefined, limit: 8 } })
        .then((res) => {
          if (stale) return;
          setResults(res.data.data);
          setStatus(res.data.data.length ? "" : "No matching patients. Register them under Patients first.");
        })
        .catch(() => { if (!stale) setStatus("Could not search patients"); });
    }, 300);
    return () => { stale = true; clearTimeout(timer); };
  }, [search]);

  if (value) {
    return (
      <div className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
        <span>{value.name} ({value.phone})</span>
        <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>Change</Button>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <Input aria-label="Search patients" placeholder="Search by name or phone" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="max-h-40 overflow-y-auto rounded-md border">
        {status ? (
          <p className="px-3 py-2 text-sm text-muted-foreground">{status}</p>
        ) : results.map((p) => (
          <button type="button" key={p.id} onClick={() => onChange(p)} className="block w-full px-3 py-2 text-left text-sm hover:bg-muted">
            {p.name} ({p.phone})
          </button>
        ))}
      </div>
    </div>
  );
}
