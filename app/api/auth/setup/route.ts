import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";
import { setSessionCookie, signSession } from "@/lib/auth";

export async function GET() {
  await dbConnect();
  const count = await Admin.countDocuments();
  return NextResponse.json({ setupNeeded: count === 0 });
}

export async function POST(req: NextRequest) {
  await dbConnect();
  const count = await Admin.countDocuments();
  if (count > 0) {
    return NextResponse.json({ error: "Setup already complete" }, { status: 400 });
  }
  const { email, password } = await req.json();
  if (!email || !password || password.length < 6) {
    return NextResponse.json(
      { error: "Email and password (min 6 chars) required" },
      { status: 400 }
    );
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const admin = await Admin.create({
    email: String(email).toLowerCase(),
    passwordHash,
  });
  const token = signSession({ sub: String(admin._id), email: admin.email });
  await setSessionCookie(token);
  return NextResponse.json({ ok: true });
}
