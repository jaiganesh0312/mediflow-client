"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ListOrdered,
  Play,
  CheckCircle2,
  SkipForward,
  AlertTriangle,
  Clock,
  User,
} from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSocket } from "@/hooks/use-socket";
import { useAuthStore } from "@/lib/stores/auth-store";
import api from "@/lib/api";
import type { Token, Doctor } from "@/lib/types";

export default function QueuePage() {
  const { hasRole } = useAuthStore();
  const { onEvent } = useSocket();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<string>("");
  const [queue, setQueue] = useState<Token[]>([]);
  const [serving, setServing] = useState<Token | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ data: Doctor[] }>("/doctors").then((res) => {
      const docs = res.data.data ?? [];
      setDoctors(docs);
      if (docs.length > 0) setSelectedDoctor(docs[0].id);
    }).catch(() => toast.error("Failed to load doctors"));
  }, []);

  const fetchQueue = useCallback(async () => {
    if (!selectedDoctor) return;
    setLoading(true);
    try {
      const [queueRes, servingRes] = await Promise.all([
        api.get<{ data: Token[] }>(`/tokens/queue/${selectedDoctor}`),
        api.get<{ data: Token | null }>(`/tokens/serving/${selectedDoctor}`),
      ]);
      setQueue(queueRes.data.data ?? []);
      setServing(servingRes.data.data ?? null);
    } catch {
      // Might not have queue yet
      setQueue([]);
      setServing(null);
    } finally {
      setLoading(false);
    }
  }, [selectedDoctor]);

  useEffect(() => { fetchQueue(); }, [fetchQueue]);

  // Real-time updates
  useEffect(() => {
    if (!selectedDoctor) return;
    const cleanups = [
      onEvent("token:issued", () => fetchQueue()),
      onEvent("token:called", () => fetchQueue()),
      onEvent("token:completed", () => fetchQueue()),
      onEvent("token:skipped", () => fetchQueue()),
      onEvent(`queue:${selectedDoctor}`, () => fetchQueue()),
    ];
    return () => cleanups.forEach((fn) => fn());
  }, [selectedDoctor, onEvent, fetchQueue]);

  async function callNext(tokenId: string) {
    try {
      await api.patch(`/tokens/${tokenId}/call`);
      toast.success("Token called!");
      fetchQueue();
    } catch { toast.error("Failed to call token"); }
  }

  async function completeToken(tokenId: string) {
    try {
      await api.patch(`/tokens/${tokenId}/complete`);
      toast.success("Consultation completed!");
      fetchQueue();
    } catch { toast.error("Failed to complete"); }
  }

  async function skipToken(tokenId: string) {
    try {
      await api.patch(`/tokens/${tokenId}/skip`);
      toast.success("Token skipped");
      fetchQueue();
    } catch { toast.error("Failed to skip"); }
  }

  const waitingTokens = queue.filter((t) => t.status === "WAITING");

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Token Queue</h1>
          <p className="text-muted-foreground">Live patient queue management</p>
        </div>
        <Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Select Doctor" />
          </SelectTrigger>
          <SelectContent>
            {doctors.map((d) => (
              <SelectItem key={d.id} value={d.id}>
                {d.name} — {d.specialization ?? "General"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Currently Serving */}
      <Card className={serving ? "border-primary/30 animate-pulse-glow" : ""}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Play className="h-5 w-5 text-primary" />
            Now Serving
          </CardTitle>
        </CardHeader>
        <CardContent>
          {serving ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-primary/10 text-2xl font-bold text-primary">
                  {serving.tokenNumber}
                </div>
                <div>
                  <p className="font-semibold">{serving.patient?.name ?? "Patient"}</p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    Called at {serving.calledAt ? new Date(serving.calledAt).toLocaleTimeString() : "—"}
                  </div>
                  {serving.isEmergency && (
                    <Badge variant="destructive" className="mt-1">
                      <AlertTriangle className="mr-1 h-3 w-3" /> Emergency
                    </Badge>
                  )}
                </div>
              </div>
              {hasRole("DOCTOR", "ADMIN") && (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => completeToken(serving.id)}>
                    <CheckCircle2 className="mr-1 h-4 w-4" /> Complete
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => skipToken(serving.id)}>
                    <SkipForward className="mr-1 h-4 w-4" /> Skip
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center py-4 text-center">
              <User className="mb-2 h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No patient currently being served</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Waiting Queue */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ListOrdered className="h-5 w-5 text-primary" />
            Waiting ({waitingTokens.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-lg" />
                  <div className="flex-1 space-y-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              ))}
            </div>
          ) : waitingTokens.length > 0 ? (
            <div className="space-y-2">
              {waitingTokens.map((token, idx) => (
                <div
                  key={token.id}
                  className={`flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50 ${
                    token.isEmergency ? "border-destructive/30 bg-destructive/5" : "border-border/50"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-sm font-bold">
                      {token.tokenNumber}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{token.patient?.name ?? "Patient"}</p>
                      <p className="text-xs text-muted-foreground">
                        Position: #{idx + 1}
                        {token.isEmergency && (
                          <Badge variant="destructive" className="ml-2 text-[10px] px-1.5 py-0">
                            EMERGENCY
                          </Badge>
                        )}
                      </p>
                    </div>
                  </div>
                  {hasRole("DOCTOR", "ADMIN") && idx === 0 && !serving && (
                    <Button size="sm" variant="outline" onClick={() => callNext(token.id)}>
                      <Play className="mr-1 h-3 w-3" /> Call
                    </Button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center py-6 text-center">
              <ListOrdered className="mb-2 h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">Queue is empty</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
