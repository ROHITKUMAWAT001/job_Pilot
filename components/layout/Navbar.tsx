import Link from "next/link";

import { Logo } from "@/components/layout/Logo";
import { LogoutButton } from "@/components/layout/LogoutButton";

type NavbarProps = {
  showAuthCta?: boolean;
  showLogout?: boolean;
};

const navigationItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Find Jobs", href: "/find-jobs" },
  { label: "Profile", href: "/profile" },
];

export function Navbar({
  showAuthCta = true,
  showLogout = false,
}: NavbarProps) {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6">
        <Logo />
        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {navigationItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-text-dark hover:text-accent"
            >
              {item.label}
            </Link>
          ))}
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
