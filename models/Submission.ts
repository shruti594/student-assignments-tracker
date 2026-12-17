import { Schema, models, model } from "mongoose";

const SubmissionSchema = new Schema({
  assignmentId: { type: Schema.Types.ObjectId, ref: "Assignment", required: true },
  studentId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  answer: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ["submitted", "evaluated"], default: "submitted" },
  marksObtained: { type: Number, default: 0 },
  teacherFeedback: { type: String, default: "" },
});

SubmissionSchema.index({ assignmentId: 1, studentId: 1 }, { unique: true });

export default models.Submission || model("Submission", SubmissionSchema);