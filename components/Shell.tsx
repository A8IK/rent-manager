"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Building2,
  Receipt,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/flats", label: "Flats", icon: Building2 },
  { href: "/records", label: "Records", icon: Receipt },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
];

export function Shell({
  children,
  buildingName,
}: {
  children: React.ReactNode;
  buildingName?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <div className="min-h-dvh flex flex-col">
      <header
        className="sticky top-0 z-30 backdrop-blur"
        style={{
          background: "color-mix(in srgb, var(--bg) 85%, transparent)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              className="btn btn-ghost md:hidden"
              style={{ width: 40, padding: 0 }}
              onClick={() => setOpen((v) => !v)}
              aria-label="Menu"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
            <Link href="/" className="font-semibold text-base truncate">
              {buildingName || "Rent Manager"}
            </Link>
          </div>
          <nav className="hidden md:flex items-center gap-1">
            {nav.map((n) => {
              const Icon = n.icon;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className="btn btn-ghost"
                  style={{
                    background: isActive(n.href)
                      ? "color-mix(in srgb, var(--border) 50%, transparent)"
                      : "transparent",
                  }}
                >
                  <Icon size={16} />
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <button
              className="btn btn-ghost"
              onClick={logout}
              aria-label="Logout"
              title="Logout"
              style={{ width: 40, padding: 0 }}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
        {open && (
          <nav
            className="md:hidden flex flex-col px-4 py-2 gap-1"
            style={{ borderTop: "1px solid var(--border)" }}
          >
            {nav.map((n) => {
              const Icon = n.icon;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className="btn btn-ghost justify-start"
                  style={{
                    background: isActive(n.href)
                      ? "color-mix(in srgb, var(--border) 50%, transparent)"
                      : "transparent",
                  }}
                >
                  <Icon size={16} />
                  {n.label}
                </Link>
              );
            })}
          </nav>
        )}
      </header>
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
