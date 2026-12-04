import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { RentRecord } from "@/models/RentRecord";
import { Flat } from "@/models/Flat";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  void Flat;

  const { searchParams } = new URL(req.url);
  const now = new Date();
  const month = Number(searchParams.get("month")) || now.getMonth() + 1;
  const year = Number(searchParams.get("year")) || now.getFullYear();

  const records = await RentRecord.find({ month, year }).populate("flat").lean();

  let totalBilled = 0;
  let totalReceived = 0;
  let totalDue = 0;
  let paidCount = 0;
  let unpaidCount = 0;
  let partialCount = 0;

  type R = {
    elecPrevReading: number;
    elecPresentReading: number;
    elecUnitRate: number;
    waterBill?: number;
    monthlyRent: number;
    serviceCharge: number;
    others?: number;
    dueCarriedOver?: number;
    paidAmount: number;
    status: string;
  };
  for (const r of records as unknown as R[]) {
    const units = Math.max(0, r.elecPresentReading - r.elecPrevReading);
    const total =
      units * (r.elecUnitRate || 0) +
      (r.waterBill || 0) +
      (r.monthlyRent || 0) +
      (r.serviceCharge || 0) +
      (r.others || 0) +
      (r.dueCarriedOver || 0);
    totalBilled += total;
    totalReceived += r.paidAmount || 0;
    totalDue += Math.max(0, total - (r.paidAmount || 0));
    if (r.status === "paid") paidCount++;
    else if (r.status === "partial") partialCount++;
    else unpaidCount++;
  }

  const flatCount = await Flat.countDocuments({ active: true });
  const recordCount = records.length;

  return NextResponse.json({
    month,
    year,
    totals: { totalBilled, totalReceived, totalDue },
    counts: { paidCount, unpaidCount, partialCount, flatCount, recordCount },
  });
}
