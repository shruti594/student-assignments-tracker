"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function StudentAssignmentDetail() {
  const params = useParams();
  const id = params?.id as string;
  
  const [a, setA] = useState<any>(null);
  const [answer, setAnswer] = useState("");
  const [sub, setSub] = useState<any>(null);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  async function loadAll() {
    if (!id) return;
    setFetching(true);
    try {
      // 1. Fetch Assignment
      const assignRes = await fetch(`/api/assignments/${id}`);
      const assignText = await assignRes.text();
      
      if (assignText.startsWith("<!DOCTYPE")) throw new Error("Server crashed. Check terminal.");
      
      const assignData = JSON.parse(assignText);
      
      if (!assignRes.ok) {
        // If it's a 403 Forbidden, it means the class doesn't match
        throw new Error(assignData.error || "Failed to load assignment");
      }

      // 2. Fetch Submission
      const subRes = await fetch(`/api/submissions?assignmentId=${id}`);
      const subData = await subRes.json();

      setA(assignData.assignment);
      setSub(subData.submissions?.[0] || null);
      setMsg({ type: "", text: "" });
    } catch (err: any) {
      console.error(err);
      setMsg({ type: "error", text: err.message });
      setA(null); 
    } finally {
      setFetching(false);
    }
  }
  
  useEffect(() => { loadAll(); }, [id]);

  async function submit() {
    if (!answer.trim()) return setMsg({ type: "error", text: "Answer cannot be empty" });
    setLoading(true);
    setMsg({ type: "", text: "" });

    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignmentId: id, answer }),
    });
    
    const j = await res.json();
    setLoading(false);
    
    if (!res.ok) return setMsg({ type: "error", text: j.error });
    
    setMsg({ type: "success", text: "Assignment submitted successfully!" });
    loadAll();
  }

  if (fetching) return <p className="p-6 text-center text-gray-500">Loading assignment details...</p>;
  
  // If it failed to load, show the exact error
  if (!a) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold text-red-600 mb-4">Assignment not found.</h1>
        <p className="bg-red-100 text-red-700 p-4 rounded">{msg.text || "Unknown error occurred."}</p>
      </div>
    );
  }
  
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-2">{a.title}</h1>
      <p className="text-sm text-gray-600 mb-4">{a.subject} • Class {a.className} • Due {new Date(a.dueDate).toLocaleDateString()} • {a.totalMarks} marks</p>
      
      <div className="bg-white shadow rounded p-4 mb-6">
        <h2 className="font-semibold mb-2">Description</h2>
        <p>{a.description}</p>
      </div>

      {msg.text && (
        <div className={`p-3 mb-4 rounded ${msg.type === "error" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
          {msg.text}
        </div>
      )}

      {sub ? (
        <div className="bg-white shadow rounded p-4">
          <h2 className="font-semibold mb-2 text-green-600">Submitted!</h2>
          <p className="text-sm whitespace-pre-wrap bg-gray-100 p-3 rounded mb-4">{sub.answer}</p>
          
          <p><strong>Status:</strong> <span className="uppercase font-semibold text-xs px-2 py-1 bg-gray-200 rounded">{sub.status}</span></p>
          {sub.status === "evaluated" && (
            <div className="mt-4 p-4 border-l-4 border-green-500 bg-green-50">
              <p className="text-lg font-bold">Marks: {sub.marksObtained}/{a.totalMarks}</p>
              <p className="text-gray-700"><strong>Feedback:</strong> {sub.teacherFeedback || "No feedback provided."}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white shadow rounded p-4">
          <h2 className="font-semibold mb-2">Your Answer</h2>
          <textarea rows={6} value={answer} onChange={(e) => setAnswer(e.target.value)} className="border p-2 w-full rounded mb-3" placeholder="Type your answer here..." />
          <button onClick={submit} disabled={loading} className="bg-slate-800 text-white px-6 py-2 rounded disabled:opacity-50">
            {loading ? "Submitting..." : "Submit Assignment"}
          </button>
        </div>
      )}
    </div>
  );
}