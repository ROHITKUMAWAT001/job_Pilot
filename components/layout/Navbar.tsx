"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Search, User } from "lucide-react";

import { Logo } from "@/components/layout/Logo";
import { LogoutButton } from "@/components/layout/LogoutButton";

type NavbarProps = {
  showAuthCta?: boolean;
  showLogout?: boolean;
};

const navigationItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutGrid },
  { label: "Find Jobs", href: "/find-jobs", icon: Search },
  { label: "Profile", href: "/profile", icon: User },
];

export function Navbar({
  showAuthCta = true,
  showLogout = false,
}: NavbarProps) {
  const pathname = usePathname();

  return (
    <header className="border-b border-border bg-surface sticky top-0 z-30">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex h-full" aria-label="Main navigation">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-2 h-full px-1 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-accent"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-t-full" />
                )}
              </Link>
            );
          })}
        </nav>
        <div className="flex min-w-24 justify-end">
          {showLogout ? <LogoutButton /> : null}
          {showAuthCta && !showLogout ? (
            <Link
              href="/login"
              className="rounded-md bg-overlay px-4 py-2 text-xs font-medium text-surface transition-colors hover:bg-overlay-dark"
            >
              Start for free
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  );
}

