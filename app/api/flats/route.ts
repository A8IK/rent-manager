import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { Flat } from "@/models/Flat";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  const flats = await Flat.find().sort({ flatNo: 1 }).lean();
  return NextResponse.json({ flats });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  const body = await req.json();
  if (!body.flatNo) {
    return NextResponse.json({ error: "Flat number required" }, { status: 400 });
  }
  try {
    const flat = await Flat.create({
      flatNo: String(body.flatNo).trim(),
      tenantName: body.tenantName || "",
      monthlyRent: Number(body.monthlyRent) || 0,
      serviceCharge: Number(body.serviceCharge) || 0,
      active: body.active !== false,
      notes: body.notes || "",
    });
    return NextResponse.json({ flat });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Create failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
