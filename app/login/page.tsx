"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Logo } from "@/components/Logo";

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [setupNeeded, setSetupNeeded] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/auth/setup")
      .then((r) => r.json())
      .then((d) => setSetupNeeded(d.setupNeeded))
      .catch(() => setSetupNeeded(false));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    const r = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const d = await r.json();
    setLoading(false);
    if (!r.ok) {
      setErr(d.error || "Login failed");
      return;
    }
    const from = params.get("from") || "/";
    router.push(from);
    router.refresh();
  }

  if (setupNeeded) {
    return <SetupForm onDone={() => router.push("/")} />;
  }

  return (
    <div className="card w-full max-w-sm p-6">
      <div className="flex justify-center mb-4">
        <Logo size={44} />
      </div>
      <h1 className="text-xl font-semibold mb-1 text-center">Welcome back</h1>
      <p className="text-sm mb-5 text-center" style={{ color: "var(--muted)" }}>
        Sign in to manage your building rent records.
      </p>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="label">Email</label>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>
        <div>
          <label className="label">Password</label>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>
        {err && (
          <div className="text-sm" style={{ color: "var(--danger)" }}>{err}</div>
        )}
        <button className="btn btn-primary w-full" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <div className="text-center text-sm">
          <Link href="/forgot-password" style={{ color: "var(--accent)" }}>
            Forgot password?
          </Link>
        </div>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-dvh flex items-center justify-center p-4">
      <div className="absolute top-4 right-4"><ThemeToggle /></div>
      <Suspense>
        <LoginInner />
      </Suspense>
    </div>
  );
}

function SetupForm({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState("atikul2585@gmail.com");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (password.length < 6) return setErr("Password must be at least 6 characters");
    if (password !== confirm) return setErr("Passwords do not match");
    setLoading(true);
    const r = await fetch("/api/auth/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const d = await r.json();
    setLoading(false);
    if (!r.ok) return setErr(d.error || "Setup failed");
    onDone();
  }

  return (
    <div className="card w-full max-w-sm p-6">
      <div className="flex justify-center mb-4">
        <Logo size={44} />
      </div>
      <h1 className="text-xl font-semibold mb-1 text-center">First-time setup</h1>
      <p className="text-sm mb-5 text-center" style={{ color: "var(--muted)" }}>
        Create your admin account. You can change the email and password later.
      </p>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="label">Admin email</label>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Password</label>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Confirm password</label>
          <input
            className="input"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
        </div>
        {err && <div className="text-sm" style={{ color: "var(--danger)" }}>{err}</div>}
        <button className="btn btn-primary w-full" disabled={loading}>
          {loading ? "Creating…" : "Create account"}
        </button>
      </form>
    </div>
  );
}
