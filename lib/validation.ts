import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name too short"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be 6+ chars"),
  role: z.enum(["admin", "teacher", "student"]),
  classname: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password required"),
});

export const userCreateSchema = registerSchema.extend({
  isActive: z.boolean().optional(),
});

export const userUpdateSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  role: z.enum(["admin", "teacher", "student"]).optional(),
  classname: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const assignmentSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(5),
  subject: z.string().min(1),
  className: z.string().min(1),
  dueDate: z.string().min(1),
  totalMarks: z.coerce.number().min(1).max(1000),
});

export const submissionSchema = z.object({
  assignmentId: z.string().min(1),
  answer: z.string().min(1),
});

export const evaluationSchema = z.object({
  marksObtained: z.coerce.number().min(0),
  teacherFeedback: z.string().optional(),
});

export const classSchema = z.object({
  className: z.string().min(1),
  section: z.string().min(1),
  classTeacherId: z.string().optional(),
  academicYear: z.string().min(4),
});