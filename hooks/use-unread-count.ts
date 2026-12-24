"use client";

import { useCallback, useEffect, useState } from "react";
import api from "@/lib/api";
import { useSocket } from "@/hooks/use-socket";

/** Dispatch after reading or deleting notifications, so the bell updates. */
export const NOTIFICATIONS_CHANGED = "notifications:changed";

export function useUnreadCount() {
  const [count, setCount] = useState(0);
  const { onEvent } = useSocket();

  const refresh = useCallback(async () => {
    try {
      const res = await api.get<{ data: { unreadCount: number } }>("/notifications/unread-count");
      setCount(res.data.data?.unreadCount ?? 0);
    } catch {
      // Keep the last known count
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 60_000);
    window.addEventListener(NOTIFICATIONS_CHANGED, refresh);
    const off = onEvent("notification:new", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener(NOTIFICATIONS_CHANGED, refresh);
      off();
    };
  }, [refresh, onEvent]);

  return count;
}
