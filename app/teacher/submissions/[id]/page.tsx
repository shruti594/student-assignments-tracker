"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EvaluatePage() {
  const { id } = useParams();
  const router = useRouter();
  const [sub, setSub] = useState<any>(null);
  const [marks, setMarks] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/submissions/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setSub(d.submission);
        setMarks(d.submission?.marksObtained || 0);
        setFeedback(d.submission?.teacherFeedback || "");
      });
  }, [id]);

  async function save() {
    setLoading(true);
    const res = await fetch(`/api/submissions/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ marksObtained: Number(marks), teacherFeedback: feedback }),
    });
    setLoading(false);
    const j = await res.json();
    if (!res.ok) return alert(j.error);
    router.push("/teacher/submissions");
  }

  if (!sub) return <p>Loading...</p>;
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-4">Evaluate Submission</h1>
      <div className="bg-white shadow rounded p-4 space-y-3">
        <p><strong>Student:</strong> {sub.studentId?.name}</p>
        <p><strong>Assignment:</strong> {sub.assignmentId?.title}</p>
        <p><strong>Total Marks:</strong> {sub.assignmentId?.totalMarks}</p>
        <div>
          <strong>Answer:</strong>
          <p className="bg-gray-100 p-2 rounded whitespace-pre-wrap">{sub.answer}</p>
        </div>
        <div>
          <label className="block text-sm">Marks Obtained</label>
          <input type="number" value={marks} onChange={(e) => setMarks(Number(e.target.value))} className="border p-2 rounded w-full" />
        </div>
        <div>
          <label className="block text-sm">Feedback</label>
          <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} rows={3} className="border p-2 rounded w-full" />
        </div>
        <button onClick={save} disabled={loading} className="bg-slate-800 text-white px-4 py-2 rounded">
          {loading ? "Saving..." : "Save Evaluation"}
        </button>
      </div>
    </div>
  );
}