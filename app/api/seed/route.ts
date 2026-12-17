import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Class from "@/models/Class";
import Assignment from "@/models/Assignment";

export async function POST() {
  await connectDB();
  const existing = await User.findOne({ email: "admin@school.com" });
  if (existing) return NextResponse.json({ message: "Already seeded" });

  const pw = await bcrypt.hash("password123", 10);

  const admin = await User.create({
    name: "Admin",
    email: "admin@school.com",
    password: pw,
    role: "admin",
    isActive: true,
  });

  const teacher = await User.create({
    name: "Teacher One",
    email: "teacher@school.com",
    password: pw,
    role: "teacher",
    isActive: true,
  });

  const student = await User.create({
    name: "Student One",
    email: "student@school.com",
    password: pw,
    role: "student",
    classname: "10-A",
    isActive: true,
  });

  await Class.create({
    className: "10",
    section: "A",
    academicYear: "2026",
    classTeacherId: teacher._id,
  });

  await Assignment.create({
    title: "Demo Assignment",
    description: "Write about yourself",
    subject: "English",
    className: "10-A",
    teacherId: teacher._id,
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    totalMarks: 100,
  });

  return NextResponse.json({
    message: "Seeded",
    logins: {
      admin: "admin@school.com / password123",
      teacher: "teacher@school.com / password123",
      student: "student@school.com / password123",
    },
  });
}