"use client";

import { Bell, LogOut, User, Stethoscope, Shield, Plus } from "lucide-react";
import { useRouter } from "next/navigation";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useUnreadCount } from "@/hooks/use-unread-count";

export function DashboardHeader() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const unread = useUnreadCount();

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "U";

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/50 bg-background/80 px-4 backdrop-blur-sm">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mx-2 h-5" />

      <div className="flex-1" />

      {/* Notifications */}
      <Button
        id="header-notifications"
        variant="ghost"
        size="icon"
        className="relative"
        onClick={() => router.push("/dashboard/notifications")}
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <Badge
            variant="destructive"
            className="absolute -right-1 -top-1 h-4 min-w-4 px-1 text-[10px]"
          >
            {unread > 99 ? "99+" : unread}
          </Badge>
        )}
      </Button>

      {/* User Menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            id="header-user-menu"
            variant="ghost"
            className="flex items-center gap-2 px-2"
          >
            <Avatar className="h-7 w-7">
              <AvatarFallback className="bg-primary/10 text-xs text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="hidden flex-col items-start text-left md:flex">
              <span className={`text-sm font-medium leading-none ${user?.role === "DOCTOR" ? "text-emerald-500" :
                user?.role === "ADMIN" ? "text-violet-500" :
                  user?.role === "RECEPTIONIST" ? "text-slate-400" :
                    "text-primary"
                }`}>
                {user?.name ?? "User"}
              </span>
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <User className="mr-2 h-4 w-4" />
            Profile
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={logout}
            className="text-destructive focus:text-destructive"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
