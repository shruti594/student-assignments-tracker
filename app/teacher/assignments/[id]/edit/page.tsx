"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import AssignmentForm from "@/components/AssignmentForm";

export default function EditAssignment() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    
    fetch(`/api/assignments/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.assignment) {
          const a = d.assignment;
          // Safely format the date
          const formattedDate = a.dueDate ? new Date(a.dueDate).toISOString().split("T")[0] : "";
          setData({ ...a, dueDate: formattedDate });
        } else {
          alert("Assignment not found");
          router.push("/teacher/assignments");
        }
      })
      .catch(() => alert("Failed to load assignment"));
  }, [id, router]);

  async function submit(values: any) {
    setLoading(true);
    const res = await fetch(`/api/assignments/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setLoading(false);
    if (res.ok) router.push("/teacher/assignments");
    else alert("Failed to update assignment");
  }

  if (!data) return <p>Loading...</p>;
  
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Edit Assignment</h1>
      <AssignmentForm defaultValues={data} onSubmit={submit} submitting={loading} />
    </div>
  );
}