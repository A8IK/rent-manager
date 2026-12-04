"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Filter } from "lucide-react";
import { formatBDT, monthName } from "@/lib/utils";

type Flat = { _id: string; flatNo: string; tenantName: string; active: boolean };

type RecordRow = {
  _id: string;
  flat: Flat | null;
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
  dueCarriedOver: number;
  paidAmount: number;
  status: "paid" | "unpaid" | "partial";
  paymentDate: string | null;
  notes?: string;
};

function computeTotal(r: RecordRow) {
  const units = Math.max(0, r.elecPresentReading - r.elecPrevReading);
  return (
    units * r.elecUnitRate +
    (r.waterBill || 0) +
    (r.monthlyRent || 0) +
    (r.serviceCharge || 0) +
    (r.others || 0) +
    (r.dueCarriedOver || 0)
  );
}

export default function RecordsPage() {
  const now = new Date();
  const [records, setRecords] = useState<RecordRow[]>([]);
  const [flats, setFlats] = useState<Flat[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    month: "",
    year: String(now.getFullYear()),
    flat: "",
    status: "",
  });

  async function load() {
    setLoading(true);
    const q = new URLSearchParams();
    if (filters.month) q.set("month", filters.month);
    if (filters.year) q.set("year", filters.year);
    if (filters.flat) q.set("flat", filters.flat);
    if (filters.status) q.set("status", filters.status);
    const [recRes, flatRes] = await Promise.all([
      fetch(`/api/records?${q}`),
      fetch(`/api/flats`),
    ]);
    const recData = await recRes.json();
    const flatData = await flatRes.json();
    setRecords(recData.records || []);
    setFlats(flatData.flats || []);
    setLoading(false);
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [filters]);

  async function remove(id: string) {
    if (!confirm("Delete this rent record?")) return;
    const r = await fetch(`/api/records/${id}`, { method: "DELETE" });
    if (!r.ok) return alert("Delete failed");
    load();
  }

  const years = useMemo(() => {
    const ys = new Set<number>();
    ys.add(now.getFullYear());
    ys.add(now.getFullYear() - 1);
    records.forEach((r) => ys.add(r.year));
    return Array.from(ys).sort((a, b) => b - a);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records]);

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-semibold">Rent records</h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Monthly bills for each flat.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            className="btn btn-ghost md:hidden"
            onClick={() => setShowFilters((v) => !v)}
          >
            <Filter size={16} /> Filters
          </button>
          <Link href="/records/new" className="btn btn-primary">
            <Plus size={16} /> New record
          </Link>
        </div>
      </div>

      <div className={`card p-3 mb-4 ${showFilters ? "" : "hidden md:block"}`}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <select
            className="select"
            value={filters.month}
            onChange={(e) => setFilters({ ...filters, month: e.target.value })}
          >
            <option value="">All months</option>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>{monthName(m)}</option>
            ))}
          </select>
          <select
            className="select"
            value={filters.year}
            onChange={(e) => setFilters({ ...filters, year: e.target.value })}
          >
            <option value="">All years</option>
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <select
            className="select"
            value={filters.flat}
            onChange={(e) => setFilters({ ...filters, flat: e.target.value })}
          >
            <option value="">All flats</option>
            {flats.map((f) => (
              <option key={f._id} value={f._id}>{f.flatNo}</option>
            ))}
          </select>
          <select
            className="select"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All statuses</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="unpaid">Unpaid</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-sm" style={{ color: "var(--muted)" }}>Loading…</div>
      ) : records.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="mb-3">No records match your filters.</p>
          <Link href="/records/new" className="btn btn-primary">
            <Plus size={16} /> Add a record
          </Link>
        </div>
      ) : (
        <>
          <div className="card overflow-x-auto hidden md:block">
            <table className="data">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Flat</th>
                  <th>Total</th>
                  <th>Paid</th>
                  <th>Balance</th>
                  <th>Status</th>
                  <th>Payment date</th>
                  <th>Notes</th>
                  <th style={{ width: 1 }}></th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => {
                  const total = computeTotal(r);
                  const balance = Math.max(0, total - (r.paidAmount || 0));
                  return (
                    <tr key={r._id}>
                      <td>{monthName(r.month)} {r.year}</td>
                      <td className="font-medium">
                        {r.flat?.flatNo || "—"}
                        {r.flat?.tenantName && (
                          <div className="text-xs" style={{ color: "var(--muted)" }}>{r.flat.tenantName}</div>
                        )}
                      </td>
                      <td>{formatBDT(total)}</td>
                      <td>{formatBDT(r.paidAmount || 0)}</td>
                      <td>{formatBDT(balance)}</td>
                      <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                      <td>{r.paymentDate ? new Date(r.paymentDate).toLocaleDateString() : <span style={{ color: "var(--muted)" }}>—</span>}</td>
                      <td style={{ maxWidth: 240 }}>
                        {r.notes ? (
                          <span title={r.notes} className="block truncate">{r.notes}</span>
                        ) : (
                          <span style={{ color: "var(--muted)" }}>—</span>
                        )}
                      </td>
                      <td>
                        <div className="flex gap-1">
                          <Link href={`/records/${r._id}`} className="btn btn-ghost" style={{ padding: "0.4rem" }}>
                            <Pencil size={14} />
                          </Link>
                          <button className="btn btn-ghost" style={{ padding: "0.4rem", color: "var(--danger)" }} onClick={() => remove(r._id)}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-3">
            {records.map((r) => {
              const total = computeTotal(r);
              const balance = Math.max(0, total - (r.paidAmount || 0));
              return (
                <div key={r._id} className="card p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold">{r.flat?.flatNo || "—"}</div>
                      <div className="text-sm" style={{ color: "var(--muted)" }}>
                        {monthName(r.month)} {r.year}
                      </div>
                    </div>
                    <span className={`badge badge-${r.status}`}>{r.status}</span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <div style={{ color: "var(--muted)" }}>Total</div>
                      <div className="font-medium">{formatBDT(total)}</div>
                    </div>
                    <div>
                      <div style={{ color: "var(--muted)" }}>Paid</div>
                      <div className="font-medium">{formatBDT(r.paidAmount || 0)}</div>
                    </div>
                    <div>
                      <div style={{ color: "var(--muted)" }}>Balance</div>
                      <div className="font-medium">{formatBDT(balance)}</div>
                    </div>
                  </div>
                  {r.notes && (
                    <div className="mt-3 text-sm">
                      <div style={{ color: "var(--muted)" }}>Notes</div>
                      <div className="whitespace-pre-wrap">{r.notes}</div>
                    </div>
                  )}
                  <div className="mt-3 flex gap-2">
                    <Link href={`/records/${r._id}`} className="btn btn-ghost flex-1">
                      <Pencil size={14} /> Edit
                    </Link>
                    <button className="btn btn-ghost" style={{ color: "var(--danger)" }} onClick={() => remove(r._id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
