import { NextRequest, NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { Settings } from "@/models/Settings";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  let s = await Settings.findOne({ key: "global" });
  if (!s) s = await Settings.create({ key: "global" });
  return NextResponse.json({ settings: s });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await dbConnect();
  const b = await req.json();
  const update: Record<string, unknown> = {};
  if (b.elecUnitRate !== undefined) update.elecUnitRate = Number(b.elecUnitRate) || 0;
  if (b.defaultServiceCharge !== undefined)
    update.defaultServiceCharge = Number(b.defaultServiceCharge) || 0;
  if (b.buildingName !== undefined) update.buildingName = b.buildingName;
  const s = await Settings.findOneAndUpdate({ key: "global" }, update, {
    new: true,
    upsert: true,
  });
  return NextResponse.json({ settings: s });
}
