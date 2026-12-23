"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ListOrdered,
  Play,
  CheckCircle2,
  SkipForward,
  AlertTriangle,
  Clock,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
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
import { IssueTokenDialog } from "@/components/issue-token-dialog";
import { errorMessage } from "@/lib/errors";
import type { Token, User } from "@/lib/types";

export default function QueuePage() {
  const { user, hasRole } = useAuthStore();
  const { onEvent } = useSocket();
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<string>(user?.role === "DOCTOR" ? user.id : "");
  const [queue, setQueue] = useState<Token[]>([]);
  const [serving, setServing] = useState<Token | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ data: User[] }>("/users", { params: { limit: 100 } }).then((res) => {
      const docs = res.data.data ?? [];
      setUsers(docs);
      // Doctors start on their own queue, everyone else on the first doctor
      if (docs.length > 0) setSelectedUser((current) => current || docs[0].id);
    }).catch(() => toast.error("Failed to load users"));
  }, []);

  const fetchQueue = useCallback(async () => {
    if (!selectedUser) return;
    setLoading(true);
    try {
      const [queueRes, servingRes] = await Promise.all([
        api.get<{ data: Token[] }>(`/tokens/queue/${selectedUser}`),
        api.get<{ data: Token | null }>(`/tokens/serving/${selectedUser}`),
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
  }, [selectedUser]);

  useEffect(() => { fetchQueue(); }, [fetchQueue]);

  // Real-time updates
  useEffect(() => {
    if (!selectedUser) return;
    const cleanups = [
      onEvent("token:issued", () => fetchQueue()),
      onEvent("token:called", () => fetchQueue()),
      onEvent("token:completed", () => fetchQueue()),
      onEvent("token:skipped", () => fetchQueue()),
      onEvent(`queue:${selectedUser}`, () => fetchQueue()),
    ];
    return () => cleanups.forEach((fn) => fn());
  }, [selectedUser, onEvent, fetchQueue]);

  async function callNext(tokenId: string) {
    try {
      await api.patch(`/tokens/${tokenId}/call`);
      toast.success("Token called!");
      fetchQueue();
    } catch (error) { toast.error(errorMessage(error, "Failed to call token")); }
  }

  async function completeToken(tokenId: string) {
    try {
      await api.patch(`/tokens/${tokenId}/complete`);
      toast.success("Consultation completed!");
      fetchQueue();
    } catch (error) { toast.error(errorMessage(error, "Failed to complete")); }
  }

  async function skipToken(tokenId: string) {
    try {
      await api.patch(`/tokens/${tokenId}/skip`);
      toast.success("Token skipped");
      fetchQueue();
    } catch (error) { toast.error(errorMessage(error, "Failed to skip")); }
  }

  const waitingTokens = queue.filter((t) => t.status === "WAITING");
  const seenTokens = queue.filter((t) => t.status === "COMPLETED");
  // Doctors may act only on their own queue
  const canAct = hasRole("ADMIN") || (hasRole("DOCTOR") && selectedUser === user?.id);
  const notesHref = (t: Token) =>
    `/dashboard/consultations/new?tokenId=${t.id}&patientId=${t.patientId}&userId=${t.userId}`;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Token Queue</h1>
          <p className="text-muted-foreground">Live patient queue management</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
        <Select value={selectedUser} onValueChange={setSelectedUser}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Select User" />
          </SelectTrigger>
          <SelectContent>
            {users.map((d) => (
              <SelectItem key={d.id} value={d.id}>
                {d.name} — {d.specialization ?? "General"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasRole("ADMIN", "RECEPTIONIST") && (
          <IssueTokenDialog
            doctors={users}
            defaultDoctorId={selectedUser}
            onIssued={(id) => (id === selectedUser ? fetchQueue() : setSelectedUser(id))}
          />
        )}
        </div>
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
              {canAct && (
                <div className="flex gap-2">
                  <Button asChild size="sm" variant="secondary">
                    <Link href={notesHref(serving)}>Consultation notes</Link>
                  </Button>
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
              <UserIcon className="mb-2 h-8 w-8 text-muted-foreground/40" />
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
                  className={`flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50 ${token.isEmergency ? "border-destructive/30 bg-destructive/5" : "border-border/50"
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
                  {canAct && idx === 0 && !serving && (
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

      {canAct && seenTokens.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-lg">Seen today ({seenTokens.length})</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {seenTokens.map((token) => (
              <div key={token.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                <span>{token.tokenNumber} {token.patient?.name}</span>
                <Button asChild size="sm" variant="outline">
                  <Link href={notesHref(token)}>Consultation notes</Link>
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
