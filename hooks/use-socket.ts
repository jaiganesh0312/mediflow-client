"use client";

import { useEffect, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_WS_URL || "http://localhost:5000";

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = io(`${SOCKET_URL}/queue`, {
      transports: ["websocket"],
      auth: { token: localStorage.getItem("mediflow_token") },
      autoConnect: true,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("[WS] Connected to queue namespace");
    });

    socket.on("connect_error", (err) => {
      console.warn("[WS] Connection failed:", err.message);
    });

    socket.on("disconnect", () => {
      console.log("[WS] Disconnected from queue namespace");
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const onEvent = useCallback((event: string, handler: (data: unknown) => void) => {
    const socket = socketRef.current;
    if (!socket) return () => {};
    socket.on(event, handler);
    return () => {
      socket.off(event, handler);
    };
  }, []);

  return { socket: socketRef.current, onEvent };
}
