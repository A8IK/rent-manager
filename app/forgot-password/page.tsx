"use client";
import Link from "next/link";
import { useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function ForgotPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/auth/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setLoading(false);
    setSent(true);
  }

  return (
    <div className="min-h-dvh flex items-center justify-center p-4">
      <div className="absolute top-4 right-4"><ThemeToggle /></div>
      <div className="card w-full max-w-sm p-6">
        <h1 className="text-xl font-semibold mb-1">Reset password</h1>
        <p className="text-sm mb-5" style={{ color: "var(--muted)" }}>
          Enter your admin email and we&apos;ll send a reset link.
        </p>
        {sent ? (
          <div className="text-sm">
            <p>If an account exists for that email, a reset link has been sent. The link expires in 1 hour.</p>
            <div className="mt-4">
              <Link href="/login" className="btn btn-ghost">Back to sign in</Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <div>
              <label className="label">Email</label>
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button className="btn btn-primary w-full" disabled={loading}>
              {loading ? "Sending…" : "Send reset link"}
            </button>
            <div className="text-center text-sm">
              <Link href="/login" style={{ color: "var(--accent)" }}>Back to sign in</Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
