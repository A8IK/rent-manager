"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  TrendingUp,
  AlertCircle,
  Building2,
  Plus,
  ArrowRight,
} from "lucide-react";
import { formatBDT, monthName } from "@/lib/utils";

type DashboardData = {
  month: number;
  year: number;
  totals: { totalBilled: number; totalReceived: number; totalDue: number };
  counts: {
    paidCount: number;
    unpaidCount: number;
    partialCount: number;
    flatCount: number;
    recordCount: number;
  };
};

type Flat = { _id: string; flatNo: string; tenantName: string; active: boolean };
type RecordRow = {
  _id: string;
  flat: Flat | null;
  month: number;
  year: number;
  status: "paid" | "unpaid" | "partial";
  elecPrevReading: number;
  elecPresentReading: number;
  elecUnitRate: number;
  waterBill: number;
  monthlyRent: number;
  serviceCharge: number;
  others: number;
  dueCarriedOver: number;
  paidAmount: number;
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

export default function DashboardPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [data, setData] = useState<DashboardData | null>(null);
  const [records, setRecords] = useState<RecordRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const [d, r] = await Promise.all([
      fetch(`/api/dashboard?month=${month}&year=${year}`).then((r) => r.json()),
      fetch(`/api/records?month=${month}&year=${year}`).then((r) => r.json()),
    ]);
    setData(d);
    setRecords(r.records || []);
    setLoading(false);
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [month, year]);

  const years = useMemo(() => {
    const ys = [];
    for (let y = now.getFullYear() - 2; y <= now.getFullYear() + 1; y++) ys.push(y);
    return ys;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Overview for {monthName(month)} {year}
          </p>
        </div>
        <div className="flex gap-2">
          <select
            className="select"
            style={{ width: "auto" }}
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>{monthName(m)}</option>
            ))}
          </select>
          <select
            className="select"
            style={{ width: "auto" }}
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {loading || !data ? (
        <div className="card p-8 text-center text-sm" style={{ color: "var(--muted)" }}>Loading…</div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            <StatCard
              label="Total billed"
              value={formatBDT(data.totals.totalBilled)}
              Icon={Wallet}
            />
            <StatCard
              label="Received"
              value={formatBDT(data.totals.totalReceived)}
              Icon={TrendingUp}
              tone="success"
            />
            <StatCard
              label="Pending due"
              value={formatBDT(data.totals.totalDue)}
              Icon={AlertCircle}
              tone="warning"
            />
            <StatCard
              label="Active flats"
              value={String(data.counts.flatCount)}
              Icon={Building2}
            />
          </div>

          <div className="card p-4 mb-5">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
              <h2 className="font-semibold">This month&apos;s records</h2>
              <Link href="/records/new" className="btn btn-primary">
                <Plus size={14} /> New record
              </Link>
            </div>
            {records.length === 0 ? (
              <div className="text-center py-6 text-sm" style={{ color: "var(--muted)" }}>
                <p className="mb-2">No records for {monthName(month)} {year}.</p>
                <Link href="/records/new" className="btn btn-ghost">
                  <Plus size={14} /> Add one
                </Link>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: "var(--border)" }}>
                {records.map((r) => {
                  const total = computeTotal(r);
                  const balance = Math.max(0, total - (r.paidAmount || 0));
                  return (
                    <Link
                      href={`/records/${r._id}`}
                      key={r._id}
                      className="flex items-center justify-between py-3 gap-3 hover:bg-[color-mix(in_srgb,var(--border)_30%,transparent)] -mx-4 px-4"
                      style={{ borderTop: "1px solid var(--border)" }}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">
                          {r.flat?.flatNo || "—"}
                          {r.flat?.tenantName && (
                            <span style={{ color: "var(--muted)", fontWeight: 400 }}>
                              {" "}· {r.flat.tenantName}
                            </span>
                          )}
                        </div>
                        <div className="text-xs" style={{ color: "var(--muted)" }}>
                          Total {formatBDT(total)} · Balance {formatBDT(balance)}
                        </div>
                      </div>
                      <span className={`badge badge-${r.status}`}>{r.status}</span>
                      <ArrowRight size={16} style={{ color: "var(--muted)" }} />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <SmallStat label="Paid" value={data.counts.paidCount} tone="success" />
            <SmallStat label="Partial" value={data.counts.partialCount} tone="warning" />
            <SmallStat label="Unpaid" value={data.counts.unpaidCount} tone="danger" />
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  Icon,
  tone,
}: {
  label: string;
  value: string;
  Icon: React.ComponentType<{ size?: number }>;
  tone?: "success" | "warning" | "danger";
}) {
  const color =
    tone === "success"
      ? "var(--success)"
      : tone === "warning"
      ? "var(--warning)"
      : tone === "danger"
      ? "var(--danger)"
      : "var(--accent)";
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium uppercase tracking-wide" style={{ color: "var(--muted)" }}>
          {label}
        </span>
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: `color-mix(in srgb, ${color} 15%, transparent)`, color }}
        >
          <Icon size={14} />
        </div>
      </div>
      <div className="text-xl font-semibold">{value}</div>
    </div>
  );
}

function SmallStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "success" | "warning" | "danger";
}) {
  const color =
    tone === "success" ? "var(--success)" : tone === "warning" ? "var(--warning)" : "var(--danger)";
  return (
    <div className="card p-4 text-center">
      <div className="text-2xl font-semibold" style={{ color }}>{value}</div>
      <div className="text-xs" style={{ color: "var(--muted)" }}>{label}</div>
    </div>
  );
}
