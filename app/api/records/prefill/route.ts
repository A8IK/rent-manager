import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { RentRecord } from "@/models/RentRecord";
import { Flat } from "@/models/Flat";
import { Settings } from "@/models/Settings";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();

  const { searchParams } = new URL(req.url);
  const flatId = searchParams.get("flat");
  if (!flatId) return NextResponse.json({ error: "flat required" }, { status: 400 });

  const flat = await Flat.findById(flatId).lean<{
    _id: unknown;
    monthlyRent: number;
    serviceCharge: number;
  }>();
  if (!flat) return NextResponse.json({ error: "Flat not found" }, { status: 404 });

  const last = await RentRecord.findOne({ flat: flatId })
    .sort({ year: -1, month: -1 })
    .lean<{
      elecPresentReading: number;
      paidAmount: number;
      elecPrevReading: number;
      elecUnitRate: number;
      waterBill: number;
      monthlyRent: number;
      serviceCharge: number;
      others: number;
      dueCarriedOver: number;
    }>();

  const settings = await Settings.findOne({ key: "global" }).lean<{
    elecUnitRate: number;
  }>();

  const prevReading = last ? last.elecPresentReading : 0;
  const lastTotal = last
    ? Math.max(0, last.elecPresentReading - last.elecPrevReading) *
        (last.elecUnitRate || 0) +
      (last.waterBill || 0) +
      (last.monthlyRent || 0) +
      (last.serviceCharge || 0) +
      (last.others || 0) +
      (last.dueCarriedOver || 0)
    : 0;
  const unpaidFromLast = last ? Math.max(0, lastTotal - (last.paidAmount || 0)) : 0;

  return NextResponse.json({
    elecPrevReading: prevReading,
    elecUnitRate: settings?.elecUnitRate ?? 13,
    monthlyRent: flat.monthlyRent,
    serviceCharge: flat.serviceCharge,
    dueCarriedOver: unpaidFromLast,
  });
}
