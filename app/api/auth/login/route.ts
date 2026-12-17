import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { loginSchema } from "@/lib/validation";
import { signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    console.log("1. Login request received");
    await connectDB();
    console.log("2. Connected to MongoDB");

    const body = await req.json();
    const data = loginSchema.parse(body);
    console.log("3. Validated data for:", data.email);

    const user = await User.findOne({ email: data.email });
    if (!user) {
      console.log("4. User not found");
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }
    
    if (!user.isActive) {
      return NextResponse.json({ error: "Account deactivated" }, { status: 403 });
    }

    const ok = await bcrypt.compare(data.password, user.password);
    if (!ok) {
      console.log("5. Password incorrect");
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }
    console.log("6. Password correct, generating token");

    const token = signToken({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      classname: user.classname,
    });

    const res = NextResponse.json({
      message: "Login success",
      user: { id: user._id, name: user.name, role: user.role, classname: user.classname },
    });
    
    res.cookies.set("token", token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    
    console.log("7. Login successful, cookie set!");
    return res;

  } catch (e: any) {
    console.error("LOGIN ERROR:", e); // This will print the exact error to terminal
    return NextResponse.json({ error: e.message || "Server error" }, { status: 500 });
  }
}