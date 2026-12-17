"use client";
import { useEffect, useState } from "react";
import DashboardCard from "@/components/DashboardCard";
import Link from "next/link";

export default function TeacherDashboard() {
  const [s, setS] = useState<any>(null);
  
  useEffect(() => {
    fetch("/api/dashboard").then((r) => r.json()).then(setS);
  }, []);
  
  if (!s) return <p>Loading...</p>;
  
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Teacher Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <DashboardCard title="My Assignments" value={s.totalAssignments || 0} />
        <DashboardCard title="Total Submissions" value={s.totalSubmissions || 0} />
        <DashboardCard title="Pending Evaluations" value={s.pending || 0} />
      </div>

      <div className="bg-white shadow rounded p-6 max-w-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">Recently Created Assignments</h2>
          <Link href="/teacher/assignments" className="text-blue-600 text-sm hover:underline">View All</Link>
        </div>
        <div className="divide-y">
          {s.recentAssignments?.length === 0 ? (
            <p className="text-gray-500 text-sm py-2">No assignments created yet.</p>
          ) : (
            s.recentAssignments?.map((a: any) => (
              <div key={a._id} className="py-3 flex justify-between items-center">
                <div>
                  <p className="font-semibold">{a.title}</p>
                  <p className="text-xs text-gray-500">{a.subject} • Class {a.className}</p>
                </div>
                <Link href={`/teacher/assignments/${a._id}/edit`} className="text-sm text-slate-600 bg-slate-100 px-3 py-1 rounded">Edit</Link>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}