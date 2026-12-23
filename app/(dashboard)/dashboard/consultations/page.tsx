"use client";

import { useEffect, useState } from "react";
import { ClipboardList, Loader2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { format } from "date-fns";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { RoleGuard } from "@/components/role-guard";
import api from "@/lib/api";
import type { Consultation } from "@/lib/types";

export default function ConsultationsPage() {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ data: Consultation[] }>("/consultations")
      .then((res) => setConsultations(res.data.data ?? []))
      .catch(() => toast.error("Failed to load consultations"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <RoleGuard allowedRoles={["DOCTOR", "ADMIN"]}>
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Consultations</h1>
        <p className="text-muted-foreground">Open a record to view it or add medicines</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (<Card key={i}><CardContent className="p-4"><div className="space-y-2"><Skeleton className="h-5 w-40" /><Skeleton className="h-4 w-32" /></div></CardContent></Card>))}
        </div>
      ) : consultations.length > 0 ? (
        <div className="space-y-3">
          {consultations.map((c) => (
            <Link key={c.id} href={`/dashboard/consultations/${c.id}`} className="block">
            <Card className="transition-all hover:border-primary/20">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">{c.diagnosis ?? "General Consultation"}</p>
                    <p className="text-sm text-muted-foreground">
                      {c.patient?.name ?? "Patient"} • Dr. {c.user?.name ?? "—"} • {format(new Date(c.createdAt), "dd MMM yyyy")}
                    </p>
                    {c.symptoms.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {c.symptoms.map((s) => (<Badge key={s} variant="secondary" className="text-xs">{s}</Badge>))}
                      </div>
                    )}
                  </div>
                  {c.followUpDate && (
                    <Badge variant="outline" className="text-xs">
                      Follow-up: {format(new Date(c.followUpDate), "dd MMM")}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center py-12">
            <ClipboardList className="mb-3 h-10 w-10 text-muted-foreground/50" />
            <p className="text-muted-foreground">No consultations found</p>
          </CardContent>
        </Card>
      )}
    </div>
    </RoleGuard>
  );
}
