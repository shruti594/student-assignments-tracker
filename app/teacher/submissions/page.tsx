"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

export default function SubmissionsPage() {
  const params = useSearchParams();
  const assignmentId = params.get("assignmentId");
  const [list, setList] = useState<any[]>([]);
  const [status, setStatus] = useState("");

  async function load() {
    const q = assignmentId ? `?assignmentId=${assignmentId}` : "";
    const r = await fetch(`/api/submissions${q}`);
    const d = await r.json();
    let items = d.submissions || [];
    if (status) items = items.filter((s: any) => s.status === status);
    setList(items);
  }
  useEffect(() => { load(); }, [assignmentId, status]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Student Submissions</h1>
      
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="border p-2 rounded mb-4">
        <option value="">All Submissions</option>
        <option value="submitted">Pending Evaluation</option>
        <option value="evaluated">Evaluated</option>
      </select>

      <div className="bg-white shadow rounded overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-200">
            <tr><th className="p-2">Student Name</th><th>Assignment</th><th>Status</th><th>Marks</th><th>Action</th></tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s._id} className="border-t">
                <td className="p-2">{s.studentId?.name || "Unknown"}</td>
                <td>{s.assignmentId?.title || "Deleted Assignment"}</td>
                <td>
                  <span className={`px-2 py-1 rounded text-xs ${s.status === "evaluated" ? "bg-green-200 text-green-800" : "bg-yellow-200 text-yellow-800"}`}>
                    {s.status}
                  </span>
                </td>
                <td>{s.status === "evaluated" ? `${s.marksObtained}/${s.assignmentId?.totalMarks}` : "-"}</td>
                <td>
                  <Link href={`/teacher/submissions/${s._id}`} className="text-blue-600 hover:underline">Evaluate</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}