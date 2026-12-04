"use client";
import { useEffect, useState } from "react";

type Settings = {
  elecUnitRate: number;
  defaultServiceCharge: number;
  buildingName: string;
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState("");

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => setSettings(d.settings));
  }, []);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    setSettingsMsg("");
    const r = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const d = await r.json();
    setSavingSettings(false);
    if (!r.ok) {
      setSettingsMsg(d.error || "Save failed");
      return;
    }
    setSettings(d.settings);
    setSettingsMsg("Saved");
    setTimeout(() => setSettingsMsg(""), 2000);
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwErr("");
    setPwMsg("");
    if (newPw.length < 6) return setPwErr("New password must be at least 6 characters");
    if (newPw !== confirmPw) return setPwErr("Passwords do not match");
    setSavingPw(true);
    const r = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
    });
    const d = await r.json();
    setSavingPw(false);
    if (!r.ok) {
      setPwErr(d.error || "Update failed");
      return;
    }
    setCurrentPw("");
    setNewPw("");
    setConfirmPw("");
    setPwMsg("Password updated");
    setTimeout(() => setPwMsg(""), 2500);
  }

  return (
    <div className="max-w-xl space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm" style={{ color: "var(--muted)" }}>
          Building defaults and your admin account.
        </p>
      </div>

      <section className="card p-5">
        <h2 className="font-semibold mb-4">Building</h2>
        {!settings ? (
          <div className="text-sm" style={{ color: "var(--muted)" }}>Loading…</div>
        ) : (
          <form onSubmit={saveSettings} className="space-y-3">
            <div>
              <label className="label">Building name (shown in the header)</label>
              <input
                className="input"
                value={settings.buildingName || ""}
                onChange={(e) => setSettings({ ...settings, buildingName: e.target.value })}
                placeholder="e.g. Rahman Mansion"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Electricity rate (৳ / unit)</label>
                <input
                  className="input"
                  type="number"
                  inputMode="decimal"
                  value={settings.elecUnitRate}
                  onChange={(e) => setSettings({ ...settings, elecUnitRate: Number(e.target.value) })}
                />
                <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                  Used as the default on new records. Old records keep the rate saved when they were created.
                </p>
              </div>
              <div>
                <label className="label">Default service charge (৳)</label>
                <input
                  className="input"
                  type="number"
                  inputMode="decimal"
                  value={settings.defaultServiceCharge}
                  onChange={(e) =>
                    setSettings({ ...settings, defaultServiceCharge: Number(e.target.value) })
                  }
                />
              </div>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button className="btn btn-primary" disabled={savingSettings}>
                {savingSettings ? "Saving…" : "Save"}
              </button>
              {settingsMsg && (
                <span
                  className="text-sm"
                  style={{ color: settingsMsg === "Saved" ? "var(--success)" : "var(--danger)" }}
                >
                  {settingsMsg}
                </span>
              )}
            </div>
          </form>
        )}
      </section>

      <section className="card p-5">
        <h2 className="font-semibold mb-4">Change password</h2>
        <form onSubmit={changePassword} className="space-y-3">
          <div>
            <label className="label">Current password</label>
            <input
              className="input"
              type="password"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">New password</label>
              <input
                className="input"
                type="password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Confirm new</label>
              <input
                className="input"
                type="password"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                required
              />
            </div>
          </div>
          {pwErr && <div className="text-sm" style={{ color: "var(--danger)" }}>{pwErr}</div>}
          {pwMsg && <div className="text-sm" style={{ color: "var(--success)" }}>{pwMsg}</div>}
          <div className="pt-2">
            <button className="btn btn-primary" disabled={savingPw}>
              {savingPw ? "Updating…" : "Update password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
