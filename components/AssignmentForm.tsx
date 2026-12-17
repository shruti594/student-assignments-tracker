"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { assignmentSchema } from "@/lib/validation";
import { z } from "zod";

type FormInput = z.input<typeof assignmentSchema>;
type FormData = z.output<typeof assignmentSchema>;

export default function AssignmentForm({
  defaultValues,
  onSubmit,
  submitting,
}: {
  defaultValues?: Partial<FormInput>;
  onSubmit: (data: FormData) => void;
  submitting?: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInput, unknown, FormData>({
    resolver: zodResolver(assignmentSchema),
    defaultValues,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 bg-white p-4 rounded shadow">
      <div>
        <label className="block text-sm">Title</label>
        <input {...register("title")} className="border p-2 w-full rounded" />
        {errors.title && <p className="text-red-500 text-sm">{errors.title.message}</p>}
      </div>
      <div>
        <label className="block text-sm">Description</label>
        <textarea {...register("description")} className="border p-2 w-full rounded" rows={3} />
        {errors.description && <p className="text-red-500 text-sm">{errors.description.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm">Subject</label>
          <input {...register("subject")} className="border p-2 w-full rounded" />
          {errors.subject && <p className="text-red-500 text-sm">{errors.subject.message}</p>}
        </div>
        <div>
          <label className="block text-sm">Class</label>
          <input {...register("className")} className="border p-2 w-full rounded" />
          {errors.className && <p className="text-red-500 text-sm">{errors.className.message}</p>}
        </div>
        <div>
          <label className="block text-sm">Due Date</label>
          <input type="date" {...register("dueDate")} className="border p-2 w-full rounded" />
          {errors.dueDate && <p className="text-red-500 text-sm">{errors.dueDate.message}</p>}
        </div>
        <div>
          <label className="block text-sm">Total Marks</label>
          <input type="number" {...register("totalMarks")} className="border p-2 w-full rounded" />
          {errors.totalMarks && <p className="text-red-500 text-sm">{errors.totalMarks.message}</p>}
        </div>
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="bg-slate-800 text-white px-4 py-2 rounded disabled:opacity-50"
      >
        {submitting ? "Saving..." : "Save"}
      </button>
    </form>
  );
}