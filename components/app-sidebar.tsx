"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  DoorOpen,
  Stethoscope,
  Users,
  CalendarCheck,
  ListOrdered,
  ClipboardList,
  BarChart3,
  Shield,
  Bell,
  Settings,
  type LucideIcon,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { useAuthStore } from "@/lib/stores/auth-store";
import type { UserRole, NavItem } from "@/lib/types";

const mainNav: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Departments", href: "/dashboard/departments", icon: Building2, roles: ["ADMIN"] },
  { title: "Rooms", href: "/dashboard/rooms", icon: DoorOpen, roles: ["ADMIN"] },
  { title: "Doctors", href: "/dashboard/doctors", icon: Stethoscope },
  { title: "Patients", href: "/dashboard/patients", icon: Users },
];

const operationsNav: NavItem[] = [
  { title: "Appointments", href: "/dashboard/appointments", icon: CalendarCheck },
  { title: "Token Queue", href: "/dashboard/queue", icon: ListOrdered },
  { title: "Consultations", href: "/dashboard/consultations", icon: ClipboardList, roles: ["DOCTOR", "ADMIN"] },
];

const adminNav: NavItem[] = [
  { title: "Analytics", href: "/dashboard/analytics", icon: BarChart3, roles: ["DOCTOR", "ADMIN"] },
  { title: "Audit Logs", href: "/dashboard/audit", icon: Shield, roles: ["ADMIN"] },
  { title: "Admin Panel", href: "/dashboard/admin", icon: Settings, roles: ["ADMIN"] },
  { title: "Notifications", href: "/dashboard/notifications", icon: Bell },
];

function NavGroup({
  label,
  items,
  pathname,
  userRole,
}: {
  label: string;
  items: NavItem[];
  pathname: string;
  userRole: UserRole | null;
}) {
  const filtered = items.filter(
    (item) => !item.roles || (userRole && item.roles.includes(userRole))
  );
  if (filtered.length === 0) return null;

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {filtered.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton asChild isActive={pathname === item.href}>
                <Link href={item.href}>
                  <item.icon className="h-4 w-4" />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function AppSidebar() {
  const pathname = usePathname();
  const { getRole } = useAuthStore();
  const userRole = getRole();

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader>
        <div className="flex items-center gap-3 px-2 py-2 group-data-[collapsible=icon]:px-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 text-primary"
            >
              <path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z" />
            </svg>
          </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-semibold">MediFlow</span>
            <span className="text-xs text-muted-foreground">Clinical Management</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <NavGroup label="Overview" items={mainNav} pathname={pathname} userRole={userRole} />
        <NavGroup label="Operations" items={operationsNav} pathname={pathname} userRole={userRole} />
        <NavGroup label="System" items={adminNav} pathname={pathname} userRole={userRole} />
      </SidebarContent>

      <SidebarFooter>
        <div className="px-2 py-2 group-data-[collapsible=icon]:hidden">
          <p className="text-xs text-muted-foreground">
            © 2026 MediFlow
          </p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
