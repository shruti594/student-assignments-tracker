import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Submission from "@/models/Submission";
import { requireRole } from "@/lib/auth";
import { userUpdateSchema } from "@/lib/validation";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const guard = await requireRole(["admin", "teacher"]);
    if (guard.error) return guard.error;
    
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });

    await connectDB();
    const user = await User.findById(id).select("-password");
    if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ user });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const guard = await requireRole(["admin"]);
    if (guard.error) return guard.error;
    
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });

    await connectDB();
    const data = userUpdateSchema.parse(await req.json());
    const update: any = { ...data };
    if (data.password) update.password = await bcrypt.hash(data.password, 10);

    const user = await User.findByIdAndUpdate(id, update, { new: true }).select("-password");
    if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
    
    return NextResponse.json({ user });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const guard = await requireRole(["admin"]);
    if (guard.error) return guard.error;
    
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });

    await connectDB();
    // Delete user's submissions first
    await Submission.deleteMany({ studentId: id });
    // Delete user
    const user = await User.findByIdAndDelete(id);
    
    if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}