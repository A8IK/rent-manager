"use client";
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Archive, ArchiveRestore } from "lucide-react";
import { formatBDT } from "@/lib/utils";

type Flat = {
  _id: string;
  flatNo: string;
  tenantName: string;
  monthlyRent: number;
  serviceCharge: number;
  active: boolean;
  notes: string;
};

export default function FlatsPage() {
  const [flats, setFlats] = useState<Flat[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Flat> | null>(null);

  async function load() {
    setLoading(true);
    const r = await fetch("/api/flats");
    const d = await r.json();
    setFlats(d.flats || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function save(data: Partial<Flat>) {
    const isEdit = !!data._id;
    const url = isEdit ? `/api/flats/${data._id}` : "/api/flats";
    const r = await fetch(url, {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const d = await r.json();
    if (!r.ok) { alert(d.error || "Save failed"); return; }
    setEditing(null);
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this flat? If it has records, archive instead.")) return;
    const r = await fetch(`/api/flats/${id}`, { method: "DELETE" });
    const d = await r.json();
    if (!r.ok) { alert(d.error || "Delete failed"); return; }
    load();
  }

  async function toggleActive(f: Flat) {
    await fetch(`/api/flats/${f._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !f.active }),
    });
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-semibold">Flats</h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Manage flats/rooms and their default rent.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing({ monthlyRent: 0, serviceCharge: 0, active: true })}>
          <Plus size={16} /> Add flat
        </button>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-sm" style={{ color: "var(--muted)" }}>Loading…</div>
      ) : flats.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="mb-3">No flats yet.</p>
          <button className="btn btn-primary" onClick={() => setEditing({ monthlyRent: 0, serviceCharge: 0, active: true })}>
            <Plus size={16} /> Add your first flat
          </button>
        </div>
      ) : (
        <>
          <div className="card overflow-hidden hidden md:block">
            <table className="data">
              <thead>
                <tr>
                  <th>Flat</th>
                  <th>Tenant</th>
                  <th>Monthly rent</th>
                  <th>Service charge</th>
                  <th>Status</th>
                  <th style={{ width: 1 }}></th>
                </tr>
              </thead>
              <tbody>
                {flats.map((f) => (
                  <tr key={f._id}>
                    <td className="font-medium">{f.flatNo}</td>
                    <td>{f.tenantName || <span style={{ color: "var(--muted)" }}>—</span>}</td>
                    <td>{formatBDT(f.monthlyRent)}</td>
                    <td>{formatBDT(f.serviceCharge)}</td>
                    <td>
                      <span className={`badge ${f.active ? "badge-paid" : "badge-unpaid"}`}>
                        {f.active ? "Active" : "Archived"}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <button className="btn btn-ghost" style={{ padding: "0.4rem" }} onClick={() => setEditing(f)} title="Edit">
                          <Pencil size={14} />
                        </button>
                        <button className="btn btn-ghost" style={{ padding: "0.4rem" }} onClick={() => toggleActive(f)} title={f.active ? "Archive" : "Restore"}>
                          {f.active ? <Archive size={14} /> : <ArchiveRestore size={14} />}
                        </button>
                        <button className="btn btn-ghost" style={{ padding: "0.4rem", color: "var(--danger)" }} onClick={() => remove(f._id)} title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-3">
            {flats.map((f) => (
              <div key={f._id} className="card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold">{f.flatNo}</div>
                    <div className="text-sm" style={{ color: "var(--muted)" }}>
                      {f.tenantName || "No tenant"}
                    </div>
                  </div>
                  <span className={`badge ${f.active ? "badge-paid" : "badge-unpaid"}`}>
                    {f.active ? "Active" : "Archived"}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <div style={{ color: "var(--muted)" }}>Rent</div>
                    <div className="font-medium">{formatBDT(f.monthlyRent)}</div>
                  </div>
                  <div>
                    <div style={{ color: "var(--muted)" }}>Service</div>
                    <div className="font-medium">{formatBDT(f.serviceCharge)}</div>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <button className="btn btn-ghost flex-1" onClick={() => setEditing(f)}>
                    <Pencil size={14} /> Edit
                  </button>
                  <button className="btn btn-ghost" onClick={() => toggleActive(f)}>
                    {f.active ? <Archive size={14} /> : <ArchiveRestore size={14} />}
                  </button>
                  <button className="btn btn-ghost" style={{ color: "var(--danger)" }} onClick={() => remove(f._id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {editing && (
        <FlatModal
          flat={editing}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
    </div>
  );
}

function FlatModal({
  flat,
  onClose,
  onSave,
}: {
  flat: Partial<Flat>;
  onClose: () => void;
  onSave: (f: Partial<Flat>) => void;
}) {
  const [form, setForm] = useState<Partial<Flat>>(flat);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.flatNo?.trim()) return alert("Flat number is required");
    setSaving(true);
    await onSave(form);
    setSaving(false);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-40 flex items-end md:items-center justify-center p-0 md:p-4"
      style={{ background: "rgba(0,0,0,0.5)" }}
      onClick={onClose}
    >
      <div
        className="card w-full max-w-md p-5 m-0 md:m-4"
        style={{ borderRadius: "14px 14px 0 0" }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold mb-4">
          {form._id ? "Edit flat" : "Add flat"}
        </h2>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="label">Flat / Room no.</label>
            <input
              className="input"
              value={form.flatNo || ""}
              onChange={(e) => setForm({ ...form, flatNo: e.target.value })}
              placeholder="e.g. A-101"
              required
            />
          </div>
          <div>
            <label className="label">Tenant name</label>
            <input
              className="input"
              value={form.tenantName || ""}
              onChange={(e) => setForm({ ...form, tenantName: e.target.value })}
              placeholder="Optional"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Monthly rent (৳)</label>
              <input
                className="input"
                type="number"
                inputMode="decimal"
                value={form.monthlyRent ?? 0}
                onChange={(e) => setForm({ ...form, monthlyRent: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="label">Service charge (৳)</label>
              <input
                className="input"
                type="number"
                inputMode="decimal"
                value={form.serviceCharge ?? 0}
                onChange={(e) => setForm({ ...form, serviceCharge: Number(e.target.value) })}
              />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea
              className="textarea"
              rows={2}
              value={form.notes || ""}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" className="btn btn-ghost flex-1" onClick={onClose}>
              Cancel
            </button>
            <button className="btn btn-primary flex-1" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
