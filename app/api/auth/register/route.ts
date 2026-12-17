import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { registerSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    const data = registerSchema.parse(body);

    const exists = await User.findOne({ email: data.email });
    if (exists) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const hashed = await bcrypt.hash(data.password, 10);
    const user = await User.create({ ...data, password: hashed, isActive: true });
    return NextResponse.json(
      { message: "Registered", user: { id: user._id, email: user.email } },
      { status: 201 }
    );
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Server error" }, { status: 400 });
  }
}