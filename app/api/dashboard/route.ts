import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Assignment from "@/models/Assignment";
import Submission from "@/models/Submission";
import { requireRole } from "@/lib/auth";

export async function GET() {
  const guard = await requireRole(["admin", "teacher", "student"]);
  if (guard.error) return guard.error;

  await connectDB();

  if (guard.user!.role === "admin") {
    const [students, teachers, assignments, submissions, recentUsers] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "teacher" }),
      Assignment.countDocuments(),
      Submission.countDocuments(),
      User.find().select("name role createdAt").sort({ createdAt: -1 }).limit(5),
    ]);
    return NextResponse.json({ students, teachers, assignments, submissions, recentUsers });
  }

  if (guard.user!.role === "teacher") {
    const assignments = await Assignment.find({ teacherId: guard.user!.id }).select("_id");
    const ids = assignments.map((a) => a._id);
    
    const [totalAssignments, totalSubmissions, pending, recentAssignments] = await Promise.all([
      assignments.length,
      Submission.countDocuments({ assignmentId: { $in: ids } }),
      Submission.countDocuments({ assignmentId: { $in: ids }, status: "submitted" }),
      Assignment.find({ teacherId: guard.user!.id }).sort({ createdAt: -1 }).limit(5),
    ]);
    return NextResponse.json({ totalAssignments, totalSubmissions, pending, recentAssignments });
  }

  // Student Dashboard
  const submissions = await Submission.find({ studentId: guard.user!.id });
  const assignments = await Assignment.find({ className: guard.user!.classname });
  
  const graded = submissions.filter((s) => s.status === "evaluated");
  const avg = graded.length > 0 
    ? Math.round(graded.reduce((sum, s) => sum + (s.marksObtained || 0), 0) / graded.length) 
    : 0;

  const recentAssignments = await Assignment.find({ className: guard.user!.classname })
    .sort({ createdAt: -1 })
    .limit(3);

  return NextResponse.json({
    totalAssignments: assignments.length,
    submitted: submissions.length,
    pending: Math.max(0, assignments.length - submissions.length),
    averageMarks: avg,
    recentAssignments
  });
}