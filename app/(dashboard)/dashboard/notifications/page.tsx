"use client";

import { useEffect, useState } from "react";
import { Bell, Check, CheckCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/api";
import { useSocket } from "@/hooks/use-socket";
import { NOTIFICATIONS_CHANGED } from "@/hooks/use-unread-count";
import type { Notification } from "@/lib/types";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchNotifications() {
    try {
      const res = await api.get<{ data: Notification[] }>("/notifications");
      setNotifications(res.data.data ?? []);
      window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED));
    } catch {
      toast.error("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchNotifications(); }, []);

  const { onEvent } = useSocket();
  useEffect(() => onEvent("notification:new", () => fetchNotifications()), [onEvent]);

  async function markRead(id: string) {
    try {
      await api.patch(`/notifications/${id}/read`);
      fetchNotifications();
    } catch { toast.error("Failed to update"); }
  }

  async function markAllRead() {
    try {
      await api.patch("/notifications/read-all");
      toast.success("All marked as read");
      fetchNotifications();
    } catch { toast.error("Failed to update"); }
  }

  async function deleteNotification(id: string) {
    try {
      await api.delete(`/notifications/${id}`);
      fetchNotifications();
    } catch { toast.error("Failed to delete"); }
  }

  const typeIcons: Record<string, string> = {
    APPOINTMENT_BOOKED: "📅",
    APPOINTMENT_CANCELLED: "❌",
    APPOINTMENT_REMINDER: "⏰",
    TOKEN_CALLED: "📢",
    EMERGENCY_ALERT: "🚨",
    SYSTEM: "⚙️",
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground">Stay updated on what&apos;s happening</p>
        </div>
        <Button variant="outline" size="sm" onClick={markAllRead}>
          <CheckCheck className="mr-1 h-4 w-4" /> Mark all read
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <Card key={i}><CardContent className="p-4"><Skeleton className="h-12 w-full" /></CardContent></Card>)}
        </div>
      ) : notifications.length > 0 ? (
        <div className="space-y-2">
          {notifications.map((n) => (
            <Card key={n.id} className={`transition-all ${!n.isRead ? "border-primary/20 bg-primary/5" : ""}`}>
              <CardContent className="flex items-start justify-between p-4">
                <div className="flex items-start gap-3">
                  <span className="text-xl">{typeIcons[n.type] ?? "📬"}</span>
                  <div>
                    <p className={`text-sm ${!n.isRead ? "font-semibold" : ""}`}>{n.title}</p>
                    <p className="text-sm text-muted-foreground">{n.message}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {format(new Date(n.createdAt), "dd MMM yyyy, HH:mm")}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  {!n.isRead && (
                    <Button variant="ghost" size="icon" onClick={() => markRead(n.id)} title="Mark read">
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => deleteNotification(n.id)} title="Delete">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center py-12">
            <Bell className="mb-3 h-10 w-10 text-muted-foreground/50" />
            <p className="text-muted-foreground">No notifications</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
