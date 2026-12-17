import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Class from "@/models/Class";
import { requireRole } from "@/lib/auth";
import { classSchema } from "@/lib/validation";

export async function GET() {
  try {
    const guard = await requireRole(["admin", "teacher", "student"]);
    if (guard.error) return guard.error;
    
    await connectDB();
    const classes = await Class.find().sort({ className: 1 });
    return NextResponse.json({ classes });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const guard = await requireRole(["admin"]);
    if (guard.error) return guard.error;

    await connectDB();
    const data = classSchema.parse(await req.json());
    const cls = await Class.create(data);
    return NextResponse.json({ cls }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to add class" }, { status: 400 });
  }
}