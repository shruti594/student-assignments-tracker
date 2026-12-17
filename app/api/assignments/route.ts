import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Assignment from "@/models/Assignment";
import { requireRole } from "@/lib/auth";
import { assignmentSchema } from "@/lib/validation";

export async function GET(req: Request) {
  try {
    const guard = await requireRole(["admin", "teacher", "student"]);
    if (guard.error) return guard.error;

    await connectDB();
    const { searchParams } = new URL(req.url);
    const className = searchParams.get("className");
    const subject = searchParams.get("subject");
    const search = searchParams.get("search") || "";

    const filter: any = {};
    
    // Student sees only their class
    if (guard.user!.role === "student") {
      filter.className = guard.user!.classname || "";
    }
    if (className) filter.className = className;
    if (subject) filter.subject = subject;
    if (search) filter.title = { $regex: search, $options: "i" };

    const assignments = await Assignment.find(filter)
      .populate("teacherId", "name email")
      .sort({ createdAt: -1 });
      
    return NextResponse.json({ assignments });
  } catch (error: any) {
    console.error("GET ASSIGNMENTS ERROR:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const guard = await requireRole(["teacher", "admin"]);
    if (guard.error) return guard.error;

    await connectDB();
    const body = await req.json();
    
    // Parse and validate
    const data = assignmentSchema.parse(body);
    
    // Create assignment
    const assignment = await Assignment.create({
      ...data,
      teacherId: guard.user!.id,
    });
    
    return NextResponse.json({ assignment }, { status: 201 });
  } catch (error: any) {
    console.error("POST ASSIGNMENT ERROR:", error);
    // If it's a Zod validation error, send a clean message
    if (error.errors) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }
    return NextResponse.json({ error: error.message || "Failed to create assignment" }, { status: 500 });
  }
}