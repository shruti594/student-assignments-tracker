import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Submission from "@/models/Submission";
import Assignment from "@/models/Assignment";
import { requireRole } from "@/lib/auth";
import { evaluationSchema } from "@/lib/validation";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const guard = await requireRole(["admin", "teacher", "student"]);
    if (guard.error) return guard.error;
    
    // NEXT.JS 16 FIX: Await the params
    const { id } = await params; 
    
    if (!mongoose.Types.ObjectId.isValid(id))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });

    await connectDB();
    const sub = await Submission.findById(id)
      .populate("assignmentId")
      .populate("studentId", "name email classname");
      
    if (!sub) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (guard.user!.role === "student" && sub.studentId._id.toString() !== guard.user!.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ submission: sub });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const guard = await requireRole(["teacher", "admin"]);
    if (guard.error) return guard.error;
    
    // NEXT.JS 16 FIX: Await the params
    const { id } = await params; 
    
    if (!mongoose.Types.ObjectId.isValid(id))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });

    await connectDB();
    const data = evaluationSchema.parse(await req.json());
    
    const sub = await Submission.findById(id).populate("assignmentId");
    if (!sub) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const assignment = await Assignment.findById(sub.assignmentId);
    if (!assignment) return NextResponse.json({ error: "Assignment missing" }, { status: 404 });

    if (data.marksObtained > assignment.totalMarks)
      return NextResponse.json({ error: "Marks exceed total" }, { status: 400 });

    sub.marksObtained = data.marksObtained;
    sub.teacherFeedback = data.teacherFeedback || "";
    sub.status = "evaluated";
    await sub.save();

    return NextResponse.json({ submission: sub });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const guard = await requireRole(["admin", "teacher"]);
    if (guard.error) return guard.error;
    
    // NEXT.JS 16 FIX: Await the params
    const { id } = await params; 
    
    if (!mongoose.Types.ObjectId.isValid(id))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });

    await connectDB();
    await Submission.findByIdAndDelete(id);
    return NextResponse.json({ message: "Deleted" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}