"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function StudentHistory() {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch only this student's submissions
    fetch("/api/submissions")
      .then((r) => r.json())
      .then((d) => {
        setList(d.submissions || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load history", err);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Previous Assignment History</h1>
      
      <div className="bg-white shadow rounded divide-y">
        {loading ? (
          <p className="p-4 text-center text-gray-500">Loading history...</p>
        ) : list.length === 0 ? (
          <p className="p-4 text-center text-gray-500">You have not submitted any assignments yet.</p>
        ) : (
          list.map((s) => (
            <div key={s._id} className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <p className="font-semibold text-lg">{s.assignmentId?.title || "Deleted Assignment"}</p>
                <p className="text-sm text-gray-500">
                  {s.assignmentId?.subject} • Submitted on {new Date(s.submittedAt).toLocaleDateString()}
                </p>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${s.status === "evaluated" ? "bg-green-200 text-green-800" : "bg-yellow-200 text-yellow-800"}`}>
                    {s.status === "evaluated" ? "Evaluated" : "Pending"}
                  </span>
                  {s.status === "evaluated" && (
                    <p className="mt-1 font-bold text-sm">
                      Marks: {s.marksObtained} / {s.assignmentId?.totalMarks}
                    </p>
                  )}
                </div>
                
                {/* Link to view the full details and feedback */}
                <Link 
                  href={`/student/assignments/${s.assignmentId?._id}`} 
                  className="bg-slate-800 text-white px-3 py-1 rounded text-sm hover:bg-slate-700"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}