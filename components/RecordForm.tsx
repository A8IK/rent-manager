"use client";
import { useEffect, useMemo, useState } from "react";
import { formatBDT, monthName } from "@/lib/utils";

export type RecordFormValues = {
  _id?: string;
  flat: string;
  month: number;
  year: number;
  billDate: string;
  elecPrevReading: number;
  elecPresentReading: number;
  elecUnitRate: number;
  waterBill: number;
  monthlyRent: number;
  serviceCharge: number;
  others: number;
  othersNote: string;
  dueCarriedOver: number;
  paidAmount: number;
  paymentDate: string;
  notes: string;
};

type Flat = { _id: string; flatNo: string; tenantName: string; active: boolean };

export function RecordForm({
  initial,
  flats,
  onSubmit,
  onCancel,
  submitLabel = "Save record",
}: {
  initial?: Partial<RecordFormValues>;
  flats: Flat[];
  onSubmit: (v: RecordFormValues) => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}) {
  const now = new Date();
  const [v, setV] = useState<RecordFormValues>({
    flat: initial?.flat || "",
    month: initial?.month ?? now.getMonth() + 1,
    year: initial?.year ?? now.getFullYear(),
    billDate: initial?.billDate ? initial.billDate.slice(0, 10) : now.toISOString().slice(0, 10),
    elecPrevReading: initial?.elecPrevReading ?? 0,
    elecPresentReading: initial?.elecPresentReading ?? 0,
    elecUnitRate: initial?.elecUnitRate ?? 13,
    waterBill: initial?.waterBill ?? 0,
    monthlyRent: initial?.monthlyRent ?? 0,
    serviceCharge: initial?.serviceCharge ?? 0,
    others: initial?.others ?? 0,
    othersNote: initial?.othersNote ?? "",
    dueCarriedOver: initial?.dueCarriedOver ?? 0,
    paidAmount: initial?.paidAmount ?? 0,
    paymentDate: initial?.paymentDate ? String(initial.paymentDate).slice(0, 10) : "",
    notes: initial?.notes ?? "",
    _id: initial?._id,
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const isEdit = !!v._id;

  useEffect(() => {
    if (isEdit) return;
    if (!v.flat) return;
    (async () => {
      const r = await fetch(`/api/records/prefill?flat=${v.flat}`);
      if (!r.ok) return;
      const d = await r.json();
      setV((prev) => ({
        ...prev,
        elecPrevReading: d.elecPrevReading ?? prev.elecPrevReading,
        elecUnitRate: d.elecUnitRate ?? prev.elecUnitRate,
        monthlyRent: d.monthlyRent ?? prev.monthlyRent,
        serviceCharge: d.serviceCharge ?? prev.serviceCharge,
        dueCarriedOver: d.dueCarriedOver ?? prev.dueCarriedOver,
      }));
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.flat]);

  const units = Math.max(0, (v.elecPresentReading || 0) - (v.elecPrevReading || 0));
  const elecAmount = units * (v.elecUnitRate || 0);
  const total = useMemo(
    () =>
      elecAmount +
      (v.waterBill || 0) +
      (v.monthlyRent || 0) +
      (v.serviceCharge || 0) +
      (v.others || 0) +
      (v.dueCarriedOver || 0),
    [elecAmount, v.waterBill, v.monthlyRent, v.serviceCharge, v.others, v.dueCarriedOver]
  );
  const balance = Math.max(0, total - (v.paidAmount || 0));
  const derivedStatus =
    v.paidAmount <= 0 ? "unpaid" : v.paidAmount >= total ? "paid" : "partial";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (!v.flat) return setErr("Please select a flat");
    setSaving(true);
    try {
      await onSubmit(v);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const activeFlats = flats.filter((f) => f.active);
  const years: number[] = [];
  for (let y = now.getFullYear() - 1; y <= now.getFullYear() + 1; y++) years.push(y);

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <section className="card p-4 space-y-3">
        <h3 className="font-semibold text-sm" style={{ color: "var(--muted)" }}>
          FLAT & PERIOD
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-3">
            <label className="label">Flat</label>
            <select
              className="select"
              value={v.flat}
              onChange={(e) => setV({ ...v, flat: e.target.value })}
              required
              disabled={isEdit}
            >
              <option value="">Select flat…</option>
              {activeFlats.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.flatNo} {f.tenantName ? `— ${f.tenantName}` : ""}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Month</label>
            <select
              className="select"
              value={v.month}
              onChange={(e) => setV({ ...v, month: Number(e.target.value) })}
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>{monthName(m)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Year</label>
            <select
              className="select"
              value={v.year}
              onChange={(e) => setV({ ...v, year: Number(e.target.value) })}
            >
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Bill date</label>
            <input
              className="input"
              type="date"
              value={v.billDate}
              onChange={(e) => setV({ ...v, billDate: e.target.value })}
            />
          </div>
        </div>
      </section>

      <section className="card p-4 space-y-3">
        <h3 className="font-semibold text-sm" style={{ color: "var(--muted)" }}>
          ELECTRICITY
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="label">Previous reading</label>
            <input
              className="input"
              type="number"
              inputMode="decimal"
              value={v.elecPrevReading}
              onChange={(e) => setV({ ...v, elecPrevReading: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="label">Present reading</label>
            <input
              className="input"
              type="number"
              inputMode="decimal"
              value={v.elecPresentReading}
              onChange={(e) => setV({ ...v, elecPresentReading: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="label">Units</label>
            <input className="input" value={units} readOnly style={{ background: "transparent" }} />
          </div>
          <div>
            <label className="label">Rate (৳/unit)</label>
            <input
              className="input"
              type="number"
              inputMode="decimal"
              value={v.elecUnitRate}
              onChange={(e) => setV({ ...v, elecUnitRate: Number(e.target.value) })}
            />
          </div>
        </div>
        <div className="text-sm" style={{ color: "var(--muted)" }}>
          Electricity amount: <span className="font-semibold" style={{ color: "var(--text)" }}>{formatBDT(elecAmount)}</span>
        </div>
      </section>

      <section className="card p-4 space-y-3">
        <h3 className="font-semibold text-sm" style={{ color: "var(--muted)" }}>
          CHARGES
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Monthly rent (৳)</label>
            <input
              className="input"
              type="number"
              inputMode="decimal"
              value={v.monthlyRent}
              onChange={(e) => setV({ ...v, monthlyRent: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="label">Service charge (৳)</label>
            <input
              className="input"
              type="number"
              inputMode="decimal"
              value={v.serviceCharge}
              onChange={(e) => setV({ ...v, serviceCharge: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="label">Water bill (৳) — optional</label>
            <input
              className="input"
              type="number"
              inputMode="decimal"
              value={v.waterBill}
              onChange={(e) => setV({ ...v, waterBill: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="label">Previous due carried over (৳)</label>
            <input
              className="input"
              type="number"
              inputMode="decimal"
              value={v.dueCarriedOver}
              onChange={(e) => setV({ ...v, dueCarriedOver: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="label">Others (৳) — optional</label>
            <input
              className="input"
              type="number"
              inputMode="decimal"
              value={v.others}
              onChange={(e) => setV({ ...v, others: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="label">Others note</label>
            <input
              className="input"
              value={v.othersNote}
              onChange={(e) => setV({ ...v, othersNote: e.target.value })}
              placeholder="e.g. Repair fee"
            />
          </div>
        </div>
      </section>

      <section
        className="card p-4"
        style={{ background: "color-mix(in srgb, var(--accent) 6%, var(--card))" }}
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-sm" style={{ color: "var(--muted)" }}>Total due</span>
          <span className="text-2xl font-semibold">{formatBDT(total)}</span>
        </div>
      </section>

      <section className="card p-4 space-y-3">
        <h3 className="font-semibold text-sm" style={{ color: "var(--muted)" }}>
          PAYMENT
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Paid amount (৳)</label>
            <input
              className="input"
              type="number"
              inputMode="decimal"
              value={v.paidAmount}
              onChange={(e) => setV({ ...v, paidAmount: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="label">Payment date</label>
            <input
              className="input"
              type="date"
              value={v.paymentDate}
              onChange={(e) => setV({ ...v, paymentDate: e.target.value })}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm pt-1">
          <span className={`badge badge-${derivedStatus}`}>
            {derivedStatus === "paid" ? "Paid" : derivedStatus === "partial" ? "Partially paid" : "Unpaid"}
          </span>
          <span style={{ color: "var(--muted)" }}>
            Balance remaining: <span className="font-semibold" style={{ color: "var(--text)" }}>{formatBDT(balance)}</span>
          </span>
        </div>
        <div>
          <label className="label">Notes</label>
          <textarea
            className="textarea"
            rows={2}
            value={v.notes}
            onChange={(e) => setV({ ...v, notes: e.target.value })}
          />
        </div>
      </section>

      {err && <div className="text-sm" style={{ color: "var(--danger)" }}>{err}</div>}

      <div className="flex gap-2">
        <button type="button" className="btn btn-ghost flex-1" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn btn-primary flex-1" disabled={saving}>
          {saving ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
