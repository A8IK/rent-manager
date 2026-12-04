import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { Flat } from "@/models/Flat";
import { RentRecord } from "@/models/RentRecord";
import { getSession } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  const { id } = await params;
  const flat = await Flat.findById(id).lean();
  if (!flat) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ flat });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  const { id } = await params;
  const body = await req.json();
  const update: Record<string, unknown> = {};
  if (body.flatNo !== undefined) update.flatNo = String(body.flatNo).trim();
  if (body.tenantName !== undefined) update.tenantName = body.tenantName;
  if (body.monthlyRent !== undefined) update.monthlyRent = Number(body.monthlyRent) || 0;
  if (body.serviceCharge !== undefined) update.serviceCharge = Number(body.serviceCharge) || 0;
  if (body.active !== undefined) update.active = !!body.active;
  if (body.notes !== undefined) update.notes = body.notes;
  try {
    const flat = await Flat.findByIdAndUpdate(id, update, { new: true });
    if (!flat) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ flat });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Update failed";
    return NextResponse.json({ error: msg }, { status: 400 });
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
  const recordCount = await RentRecord.countDocuments({ flat: id });
  if (recordCount > 0) {
    return NextResponse.json(
      {
        error:
          "This flat has rent records. Archive it instead (set active = false) to keep history.",
      },
      { status: 400 }
    );
  }
  await Flat.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
