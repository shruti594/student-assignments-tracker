import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Submission from "@/models/Submission";
import Assignment from "@/models/Assignment";
import { requireRole } from "@/lib/auth";
import { submissionSchema } from "@/lib/validation";

export async function GET(req: Request) {
  try {
    const guard = await requireRole(["admin", "teacher", "student"]);
    if (guard.error) return guard.error;

    await connectDB();
    const { searchParams } = new URL(req.url);
    const assignmentId = searchParams.get("assignmentId");
    const studentId = searchParams.get("studentId");

    const filter: any = {};
    if (assignmentId) filter.assignmentId = assignmentId;
    if (studentId) filter.studentId = studentId;

    // Student sees only own
    if (guard.user!.role === "student") filter.studentId = guard.user!.id;

    const submissions = await Submission.find(filter)
      .populate("assignmentId", "title className subject totalMarks")
      .populate("studentId", "name email classname")
      .sort({ submittedAt: -1 });
      
    return NextResponse.json({ submissions });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const guard = await requireRole(["student"]);
    if (guard.error) return guard.error;

    await connectDB();
    const data = submissionSchema.parse(await req.json());
    const assignment = await Assignment.findById(data.assignmentId);
    if (!assignment) return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    if (assignment.className !== guard.user!.classname)
      return NextResponse.json({ error: "Not your class" }, { status: 403 });
    if (new Date(assignment.dueDate) < new Date())
      return NextResponse.json({ error: "Deadline passed" }, { status: 400 });

    const exists = await Submission.findOne({
      assignmentId: data.assignmentId,
      studentId: guard.user!.id,
    });
    if (exists) return NextResponse.json({ error: "Already submitted" }, { status: 409 });

    const submission = await Submission.create({
      assignmentId: data.assignmentId,
      studentId: guard.user!.id,
      answer: data.answer,
      status: "submitted",
    });
    return NextResponse.json({ submission }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}