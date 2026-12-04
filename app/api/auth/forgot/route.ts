import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { dbConnect } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";
import { sendPasswordResetEmail } from "@/lib/mail";

export async function POST(req: NextRequest) {
  await dbConnect();
  const { email } = await req.json();
  if (!email) {
    return NextResponse.json({ error: "Email required" }, { status: 400 });
  }
  const admin = await Admin.findOne({ email: String(email).toLowerCase() });
  if (admin) {
    const token = crypto.randomBytes(32).toString("hex");
    admin.resetToken = token;
    admin.resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await admin.save();
    const base = process.env.APP_URL || req.nextUrl.origin;
    const resetUrl = `${base}/reset-password?token=${token}`;
    await sendPasswordResetEmail(admin.email, resetUrl);
  }
  return NextResponse.json({ ok: true });
}
