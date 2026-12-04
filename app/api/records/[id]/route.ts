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

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  void Flat;
  const { id } = await params;
  const record = await RentRecord.findById(id).populate("flat").lean();
  if (!record) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ record });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  const { id } = await params;
  const b = await req.json();

  const existing = await RentRecord.findById(id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const fields = [
    "billDate",
    "elecPrevReading",
    "elecPresentReading",
    "elecUnitRate",
    "waterBill",
    "monthlyRent",
    "serviceCharge",
    "others",
    "othersNote",
    "dueCarriedOver",
    "paidAmount",
    "paymentDate",
    "notes",
    "month",
    "year",
    "flat",
  ];
  for (const f of fields) {
    if (b[f] !== undefined) {
      if (f === "billDate" || f === "paymentDate") {
        (existing as unknown as Record<string, unknown>)[f] = b[f] ? new Date(b[f]) : null;
      } else if (
        [
          "elecPrevReading",
          "elecPresentReading",
          "elecUnitRate",
          "waterBill",
          "monthlyRent",
          "serviceCharge",
          "others",
          "dueCarriedOver",
          "paidAmount",
          "month",
          "year",
        ].includes(f)
      ) {
        (existing as unknown as Record<string, unknown>)[f] = Number(b[f]) || 0;
      } else {
        (existing as unknown as Record<string, unknown>)[f] = b[f];
      }
    }
  }

  const total = computeTotal(existing as unknown as Parameters<typeof computeTotal>[0]);
  existing.status = deriveStatus(total, existing.paidAmount || 0);

  try {
    await existing.save();
    return NextResponse.json({ record: existing });
  } catch (e) {
    const err = e as { code?: number; message?: string };
    if (err.code === 11000) {
      return NextResponse.json(
        { error: "A record for this flat and month already exists." },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: err.message || "Update failed" }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  const { id } = await params;
  await RentRecord.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
