"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EvaluatePage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  
  const [sub, setSub] = useState<any>(null);
  const [marks, setMarks] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!id) return;
    
    fetch(`/api/submissions/${id}`)
      .then((r) => r.text())
      .then((text) => {
        if (text.startsWith("<!DOCTYPE")) {
          alert("Server crashed while loading.");
          return;
        }
        const d = JSON.parse(text);
        setSub(d.submission);
        setMarks(d.submission?.marksObtained || 0);
        setFeedback(d.submission?.teacherFeedback || "");
      })
      .catch(() => alert("Failed to load submission"))
      .finally(() => setFetching(false));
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

  if (fetching) return <p className="p-4">Loading...</p>;
  if (!sub) return <p className="p-4 text-red-500">Submission not found.</p>;
  
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-4">Evaluate Submission</h1>
      <div className="bg-white shadow rounded p-4 space-y-4">
        <p><strong>Student:</strong> {sub.studentId?.name}</p>
        <p><strong>Assignment:</strong> {sub.assignmentId?.title}</p>
        <p><strong>Max Marks:</strong> {sub.assignmentId?.totalMarks}</p>
        
        <div>
          <strong>Student's Answer:</strong>
          <p className="bg-gray-100 p-3 rounded mt-1 whitespace-pre-wrap">{sub.answer}</p>
        </div>
        
        <div>
          <label className="block text-sm font-semibold mb-1">Marks Obtained</label>
          <input 
            type="number" 
            value={marks} 
            onChange={(e) => setMarks(Number(e.target.value))} 
            className="border p-2 rounded w-full" 
            max={sub.assignmentId?.totalMarks}
          />
        </div>
        
        <div>
          <label className="block text-sm font-semibold mb-1">Teacher Feedback</label>
          <textarea 
            value={feedback} 
            onChange={(e) => setFeedback(e.target.value)} 
            rows={3} 
            className="border p-2 rounded w-full" 
            placeholder="Write your feedback here..." 
          />
        </div>
        
        <button 
          onClick={save} 
          disabled={loading} 
          className="bg-slate-800 text-white px-6 py-2 rounded disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save Evaluation"}
        </button>
      </div>
    </div>
  );
}