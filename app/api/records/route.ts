import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { RentRecord } from "@/models/RentRecord";
import { Flat } from "@/models/Flat";
import { getSession } from "@/lib/auth";

function computeTotal(r: {
  elecPrevReading: number;
  elecPresentReading: number;
  elecUnitRate: number;
  waterBill?: number;
  monthlyRent: number;
  serviceCharge: number;
  others?: number;
  dueCarriedOver?: number;
}) {
  const units = Math.max(0, (r.elecPresentReading || 0) - (r.elecPrevReading || 0));
  const elec = units * (r.elecUnitRate || 0);
  return (
    elec +
    (r.waterBill || 0) +
    (r.monthlyRent || 0) +
    (r.serviceCharge || 0) +
    (r.others || 0) +
    (r.dueCarriedOver || 0)
  );
}

function deriveStatus(total: number, paid: number): "paid" | "unpaid" | "partial" {
  if (paid <= 0) return "unpaid";
  if (paid >= total) return "paid";
  return "partial";
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  // Ensure Flat model is registered before populate
  void Flat;
  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month");
  const year = searchParams.get("year");
  const flat = searchParams.get("flat");
  const status = searchParams.get("status");

  const q: Record<string, unknown> = {};
  if (month) q.month = Number(month);
  if (year) q.year = Number(year);
  if (flat) q.flat = flat;
  if (status && ["paid", "unpaid", "partial"].includes(status)) q.status = status;

  const records = await RentRecord.find(q)
    .populate("flat")
    .sort({ year: -1, month: -1, createdAt: -1 })
    .lean();
  return NextResponse.json({ records });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  const b = await req.json();
  if (!b.flat || !b.month || !b.year) {
    return NextResponse.json({ error: "flat, month, year required" }, { status: 400 });
  }
  const payload = {
    flat: b.flat,
    month: Number(b.month),
    year: Number(b.year),
    billDate: b.billDate ? new Date(b.billDate) : new Date(),
    elecPrevReading: Number(b.elecPrevReading) || 0,
    elecPresentReading: Number(b.elecPresentReading) || 0,
    elecUnitRate: Number(b.elecUnitRate) || 0,
    waterBill: Number(b.waterBill) || 0,
    monthlyRent: Number(b.monthlyRent) || 0,
    serviceCharge: Number(b.serviceCharge) || 0,
    others: Number(b.others) || 0,
    othersNote: b.othersNote || "",
    dueCarriedOver: Number(b.dueCarriedOver) || 0,
    paidAmount: Number(b.paidAmount) || 0,
    paymentDate: b.paymentDate ? new Date(b.paymentDate) : null,
    notes: b.notes || "",
    status: "unpaid" as "paid" | "unpaid" | "partial",
  };
  const total = computeTotal(payload);
  payload.status = deriveStatus(total, payload.paidAmount);
  try {
    const rec = await RentRecord.create(payload);
    return NextResponse.json({ record: rec });
  } catch (e) {
    const err = e as { code?: number; message?: string };
    if (err.code === 11000) {
      return NextResponse.json(
        { error: "A record for this flat and month already exists." },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: err.message || "Create failed" }, { status: 400 });
  }
}
