import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { requireRole } from "@/lib/auth";
import { userCreateSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const guard = await requireRole(["admin", "teacher"]);
  if (guard.error) return guard.error;

  await connectDB();
  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role");
  const search = searchParams.get("search") || "";

  const filter: any = {};
  if (role) filter.role = role;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
  return NextResponse.json({ users });
}

export async function POST(req: Request) {
  const guard = await requireRole(["admin"]);
  if (guard.error) return guard.error;

  try {
    await connectDB();
    const body = await req.json();
    
    // Validate the body with Zod
    const data = userCreateSchema.parse(body);

    // Check for duplicate email
    const exists = await User.findOne({ email: data.email });
    if (exists) {
      return NextResponse.json({ error: "Email already exists. Please use a different email." }, { status: 409 });
    }

    const hashed = await bcrypt.hash(data.password, 10);
    const user = await User.create({ ...data, password: hashed });
    
    return NextResponse.json({ message: "User created successfully", user }, { status: 201 });
  } catch (e: any) {
    // Catch Zod validation errors
    if (e.errors) {
      return NextResponse.json({ error: e.errors[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: e.message || "Failed to create user" }, { status: 400 });
  }
}