export type Role = "admin" | "teacher" | "student";

export interface IUser {
  _id?: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  classname?: string;
  isActive: boolean;
  createdAt?: Date;
}

export interface IAssignment {
  _id?: string;
  title: string;
  description: string;
  subject: string;
  className: string;
  teacherId: string;
  dueDate: string;
  totalMarks: number;
  createdAt?: Date;
}

export interface ISubmission {
  _id?: string;
  assignmentId: string;
  studentId: string;
  answer: string;
  submittedAt?: Date;
  status: "submitted" | "evaluated";
  marksObtained?: number;
  teacherFeedback?: string;
}

export interface IClass {
  _id?: string;
  className: string;
  section: string;
  classTeacherId?: string;
  academicYear: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  classname?: string;
}