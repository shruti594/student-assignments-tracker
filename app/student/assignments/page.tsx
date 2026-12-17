"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function StudentAssignments() {
  const [list, setList] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(`/api/assignments?search=${search}`)
      .then((r) => r.json())
      .then((d) => setList(d.assignments || []));
  }, [search]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">My Assignments</h1>
      <input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="border p-2 rounded mb-3 w-full md:w-64" />
      <ul className="bg-white shadow rounded divide-y">
        {list.map((a) => (
          <li key={a._id} className="p-3 flex justify-between items-center">
            <div>
              <p className="font-semibold">{a.title}</p>
              <p className="text-sm text-gray-500">{a.subject} • Due {new Date(a.dueDate).toLocaleDateString()}</p>
            </div>
            <Link href={`/student/assignments/${a._id}`} className="text-blue-600">Open</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}