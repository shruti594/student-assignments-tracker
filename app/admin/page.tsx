"use client";
import { useEffect, useState } from "react";
import DashboardCard from "@/components/DashboardCard";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard").then((r) => r.json()).then((d) => {
      setStats(d);
      setLoading(false);
    });
  }, []);

  if (loading) return <p>Loading...</p>;
  
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <DashboardCard title="Total Students" value={stats.students || 0} />
        <DashboardCard title="Total Teachers" value={stats.teachers || 0} />
        <DashboardCard title="Total Assignments" value={stats.assignments || 0} />
        <DashboardCard title="Total Submissions" value={stats.submissions || 0} />
      </div>

      <div className="bg-white shadow rounded p-6 max-w-2xl">
        <h2 className="text-lg font-bold mb-4">Recently Added Users</h2>
        <div className="divide-y">
          {stats.recentUsers?.map((u: any) => (
            <div key={u._id} className="py-3 flex justify-between items-center">
              <div>
                <p className="font-semibold">{u.name}</p>
                <p className="text-xs text-gray-500">Registered on {new Date(u.createdAt).toLocaleDateString()}</p>
              </div>
              <span className="px-2 py-1 bg-slate-100 text-slate-800 text-xs rounded capitalize">
                {u.role}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}