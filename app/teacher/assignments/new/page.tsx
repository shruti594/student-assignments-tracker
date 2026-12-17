"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AssignmentForm from "@/components/AssignmentForm";

export default function NewAssignment() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function submit(data: any) {
    setLoading(true);
    const res = await fetch("/api/assignments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setLoading(false);
    if (res.ok) router.push("/teacher/assignments");
    else alert("Failed to create assignment");
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Create New Assignment</h1>
      <AssignmentForm onSubmit={submit} submitting={loading} />
    </div>
  );
}