import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Class from "@/models/Class";
import { requireRole } from "@/lib/auth";

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const guard = await requireRole(["admin"]);
    if (guard.error) return guard.error;
    
    // NEXT.JS 16 FIX: Await the params
    const { id } = await params;
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    await connectDB();
    const deletedClass = await Class.findByIdAndDelete(id);
    
    if (!deletedClass) {
      return NextResponse.json({ error: "Class not found" }, { status: 404 });
    }
    
    return NextResponse.json({ message: "Deleted" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}