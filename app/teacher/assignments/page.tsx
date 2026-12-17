"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function AssignmentsPage() {
  const [list, setList] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  async function load() {
    const r = await fetch(`/api/assignments?search=${search}`);
    const d = await r.json();
    setList(d.assignments || []);
  }
  useEffect(() => { load(); }, [search]);

  async function del(id: string) {
    if (!confirm("Delete assignment and all its submissions?")) return;
    await fetch(`/api/assignments/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Assignments</h1>
        <Link href="/teacher/assignments/new" className="bg-slate-800 text-white px-4 py-2 rounded">
          + Create New
        </Link>
      </div>
      
      <input placeholder="Search assignments..." value={search} onChange={(e) => setSearch(e.target.value)} className="border p-2 rounded mb-4 w-full md:w-64" />
      
      <div className="bg-white shadow rounded overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-200">
            <tr><th className="p-2">Title</th><th>Class</th><th>Subject</th><th>Due Date</th><th>Marks</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {list.map((a) => (
              <tr key={a._id} className="border-t">
                <td className="p-2 font-semibold">{a.title}</td>
                <td>{a.className}</td>
                <td>{a.subject}</td>
                <td>{new Date(a.dueDate).toLocaleDateString()}</td>
                <td>{a.totalMarks}</td>
                <td className="space-x-3 p-2">
                  <Link href={`/teacher/assignments/${a._id}/edit`} className="text-blue-600 hover:underline">Edit</Link>
                  <Link href={`/teacher/submissions?assignmentId=${a._id}`} className="text-green-600 hover:underline">View Subs</Link>
                  <button onClick={() => del(a._id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}