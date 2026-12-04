"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";

function ResetInner() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState("");
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (password.length < 6) return setErr("Password must be at least 6 characters");
    if (password !== confirm) return setErr("Passwords do not match");
    setLoading(true);
    const r = await fetch("/api/auth/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const d = await r.json();
    setLoading(false);
    if (!r.ok) return setErr(d.error || "Reset failed");
    setOk(true);
    setTimeout(() => router.push("/login"), 1500);
  }

  if (!token) {
    return (
      <div className="card w-full max-w-sm p-6">
        <p>Missing token. Request a new link from the <Link style={{ color: "var(--accent)" }} href="/forgot-password">forgot password</Link> page.</p>
      </div>
    );
  }

  return (
    <div className="card w-full max-w-sm p-6">
      <h1 className="text-xl font-semibold mb-1">Set a new password</h1>
      <p className="text-sm mb-5" style={{ color: "var(--muted)" }}>Enter a new password for your account.</p>
      {ok ? (
        <div className="text-sm">Password updated. Redirecting to sign in…</div>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="label">New password</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <div>
            <label className="label">Confirm password</label>
            <input className="input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          </div>
          {err && <div className="text-sm" style={{ color: "var(--danger)" }}>{err}</div>}
          <button className="btn btn-primary w-full" disabled={loading}>
            {loading ? "Updating…" : "Update password"}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPage() {
  return (
    <div className="min-h-dvh flex items-center justify-center p-4">
      <div className="absolute top-4 right-4"><ThemeToggle /></div>
      <Suspense>
        <ResetInner />
      </Suspense>
    </div>
  );
}
