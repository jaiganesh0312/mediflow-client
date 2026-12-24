"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/stores/auth-store";

export function PublicNavbar() {
  const pathname = usePathname();
  const { isAuthenticated, user, hydrate } = useAuthStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const onLoginPage = pathname === "/login";
  const primaryHref = isAuthenticated ? "/dashboard" : onLoginPage ? "/" : "/login";
  const primaryLabel = isAuthenticated
    ? "Open Dashboard"
    : onLoginPage
      ? "Back to Home"
      : "Staff Sign In";

  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 text-primary"
            >
              <path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-2z" />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight">MediFlow</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          <Link href="/#features" className="transition-colors hover:text-foreground">
            Features
          </Link>
          <Link href="/#workflow" className="transition-colors hover:text-foreground">
            Workflow
          </Link>
          <Link href="/#roles" className="transition-colors hover:text-foreground">
            Clinic Roles
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated && user && (
            <span className="hidden text-xs text-muted-foreground sm:inline">
              Signed in as <strong className="text-foreground">{user.name}</strong>
            </span>
          )}
          <Button asChild size="sm" variant={onLoginPage && !isAuthenticated ? "outline" : "default"}>
            <Link href={primaryHref}>
              {primaryLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="relative z-10 border-t border-border/40 bg-background/60 py-8 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <span className="font-semibold text-foreground">MediFlow</span>
          <span>· Clinical Appointment & Patient Flow</span>
          <span className="text-border">•</span>
          <span>
            Made by <span className="font-medium text-foreground">Jaiganesh</span>
          </span>
        </div>
        <div className="flex items-center gap-5">
          <Link href="/" className="transition-colors hover:text-foreground">
            Home
          </Link>
          <Link href="/login" className="transition-colors hover:text-foreground">
            Staff Login
          </Link>
          <Link href="/dashboard" className="transition-colors hover:text-foreground">
            Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}
