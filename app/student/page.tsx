"use client";
import { useEffect, useState } from "react";
import DashboardCard from "@/components/DashboardCard";
import Link from "next/link";

export default function StudentDashboard() {
  const [s, setS] = useState<any>(null);
  
  useEffect(() => {
    fetch("/api/dashboard").then((r) => r.json()).then(setS);
  }, []);
  
  if (!s) return <p>Loading...</p>;
  
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Student Dashboard</h1>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <DashboardCard title="Total Assignments" value={s.totalAssignments || 0} />
        <DashboardCard title="Submitted" value={s.submitted || 0} />
        <DashboardCard title="Pending" value={s.pending || 0} />
        <DashboardCard title="Average Marks" value={s.averageMarks || 0} />
      </div>

      <div className="bg-white shadow rounded p-6 max-w-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">Recent Assignments for Your Class</h2>
          <Link href="/student/assignments" className="text-blue-600 text-sm hover:underline">View All</Link>
        </div>
        <div className="divide-y">
          {s.recentAssignments?.length === 0 ? (
            <p className="text-gray-500 text-sm py-2">No assignments posted yet.</p>
          ) : (
            s.recentAssignments?.map((a: any) => (
              <div key={a._id} className="py-3 flex justify-between items-center">
                <div>
                  <p className="font-semibold">{a.title}</p>
                  <p className="text-xs text-gray-500">{a.subject} • Due: {new Date(a.dueDate).toLocaleDateString()}</p>
                </div>
                <Link href={`/student/assignments/${a._id}`} className="text-sm bg-slate-800 text-white px-3 py-1 rounded">Open</Link>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}