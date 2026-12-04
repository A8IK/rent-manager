"use client";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return <button className="btn btn-ghost" aria-label="Toggle theme" style={{ width: 40, padding: 0 }} />;
  }
  const current = theme === "system" ? resolvedTheme : theme;
  const isDark = current === "dark";
  return (
    <button
      className="btn btn-ghost"
      style={{ width: 40, padding: 0 }}
      aria-label="Toggle theme"
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
