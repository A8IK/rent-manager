import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";

export async function POST(req: NextRequest) {
  await dbConnect();
  const { token, password } = await req.json();
  if (!token || !password || password.length < 6) {
    return NextResponse.json(
      { error: "Token and new password (min 6 chars) required" },
      { status: 400 }
    );
  }
  const admin = await Admin.findOne({
    resetToken: token,
    resetTokenExpiresAt: { $gt: new Date() },
  });
  if (!admin) {
    return NextResponse.json({ error: "Invalid or expired token" }, { status: 400 });
  }
  admin.passwordHash = await bcrypt.hash(password, 10);
  admin.resetToken = null;
  admin.resetTokenExpiresAt = null;
  await admin.save();
  return NextResponse.json({ ok: true });
}
