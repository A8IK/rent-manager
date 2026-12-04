import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await dbConnect();
  const { currentPassword, newPassword } = await req.json();
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    return NextResponse.json(
      { error: "Current and new password (min 6 chars) required" },
      { status: 400 }
    );
  }
  const admin = await Admin.findById(session.sub);
  if (!admin) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
  }
  const ok = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!ok) {
    return NextResponse.json({ error: "Current password incorrect" }, { status: 400 });
  }
  admin.passwordHash = await bcrypt.hash(newPassword, 10);
  await admin.save();
  return NextResponse.json({ ok: true });
}
