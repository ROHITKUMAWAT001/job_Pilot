import Link from "next/link";

import { Logo } from "@/components/layout/Logo";

const footerItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
];

export function Footer() {
  return (
    <footer className="bg-surface">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <Logo />
        <nav
          className="flex items-center gap-5 text-xs text-text-secondary"
          aria-label="Footer navigation"
        >
          {footerItems.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-accent">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
