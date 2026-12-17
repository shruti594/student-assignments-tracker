import { Schema, models, model } from "mongoose";

const ClassSchema = new Schema({
  className: { type: String, required: true },
  section: { type: String, required: true },
  classTeacherId: { type: Schema.Types.ObjectId, ref: "User" },
  academicYear: { type: String, required: true },
});

export default models.Class || model("Class", ClassSchema);