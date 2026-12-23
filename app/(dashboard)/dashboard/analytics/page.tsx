"use client";

import { useEffect, useState } from "react";
import { BarChart3, Clock, Users, TrendingUp } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/lib/stores/auth-store";
import { RoleGuard } from "@/components/role-guard";
import api from "@/lib/api";
import type { WaitTimeAnalytics, UserLoadItem, PeakHourItem, UserLoadResponse, PeakHoursResponse } from "@/lib/types";

export default function AnalyticsPage() {
  const [waitTimes, setWaitTimes] = useState<WaitTimeAnalytics | null>(null);
  const [userLoad, setUserLoad] = useState<UserLoadItem[]>([]);
  const [peakHours, setPeakHours] = useState<PeakHourItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState("");

  useEffect(() => {
    async function fetchAnalytics() {
      setLoading(true);
      try {
        const params = date ? { date } : {};
        const [wtRes, dlRes, phRes] = await Promise.all([
          api.get<{ data: WaitTimeAnalytics }>("/analytics/wait-times", { params }),
          api.get<{ data: UserLoadResponse }>("/analytics/user-load", { params }),
          api.get<{ data: PeakHoursResponse }>("/analytics/peak-hours", { params }),
        ]);
        setWaitTimes(wtRes.data.data);
        setUserLoad(dlRes.data.data.users);
        setPeakHours(phRes.data.data.hourlyDistribution);
      } catch {
        toast.error("Failed to load analytics");
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, [date]);

  // Bars are scaled to the busiest hour; ties are all marked as peak
  const busiest = Math.max(...peakHours.map((p) => p.total));

  return (
    <RoleGuard allowedRoles={["DOCTOR", "ADMIN"]}>
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">Performance insights and metrics</p>
        </div>
        <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-auto" />
      </div>

      {/* Wait Time Cards */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1,2,3,4].map(i => <Card key={i}><CardContent className="p-5"><Skeleton className="h-12 w-full" /></CardContent></Card>)}
        </div>
      ) : waitTimes && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">Avg Wait Time</p>
              <p className="mt-1 text-3xl font-bold">{waitTimes.avgWaitMin}<span className="text-lg text-muted-foreground">min</span></p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">Avg Consultation</p>
              <p className="mt-1 text-3xl font-bold">{waitTimes.avgConsultMin}<span className="text-lg text-muted-foreground">min</span></p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">Min Wait</p>
              <p className="mt-1 text-3xl font-bold">{waitTimes.minWaitMin}<span className="text-lg text-muted-foreground">min</span></p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">Patients Seen</p>
              <p className="mt-1 text-3xl font-bold">{waitTimes.totalPatients}</p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* User Load */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5 text-primary" />
              User Load
            </CardTitle>
          </CardHeader>
          <CardContent>
            {userLoad.length > 0 ? (
              <div className="space-y-3">
                {userLoad.map((doc) => (
                  <div key={doc.userId} className="flex items-center justify-between rounded-lg border border-border/50 p-3">
                    <div>
                      <p className="font-medium text-sm">{doc.name}</p>
                      <p className="text-xs text-muted-foreground">{doc.appointments} appointments, {doc.totalTokens} tokens</p>
                    </div>
                    <div className="flex gap-1">
                      <Badge variant="secondary" className="text-xs">{doc.completed} done</Badge>
                      {doc.waiting > 0 && <Badge variant="outline" className="text-xs">{doc.waiting} waiting</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No data available</p>
            )}
          </CardContent>
        </Card>

        {/* Peak Hours */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-primary" />
              Peak Hours
            </CardTitle>
          </CardHeader>
          <CardContent>
            {peakHours.length > 0 ? (
              <div className="space-y-1">
                {peakHours.map((ph) => (
                  <div key={ph.hour} className="flex items-center gap-3">
                    <span className="w-12 text-xs text-muted-foreground font-mono">
                      {String(ph.hour).padStart(2, "0")}:00
                    </span>
                    <div className="flex-1 h-6 rounded bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded transition-all ${ph.total === busiest ? "bg-primary" : "bg-primary/30"}`}
                        style={{ width: `${Math.min(100, (ph.total / busiest) * 100)}%` }}
                      />
                    </div>
                    <span className="w-8 text-xs text-right font-mono">{ph.total}</span>
                    {ph.total === busiest && <Badge variant="destructive" className="text-[10px] px-1.5 py-0">Peak</Badge>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No data available</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
    </RoleGuard>
  );
}
