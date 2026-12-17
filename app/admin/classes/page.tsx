"use client";
import { useEffect, useState } from "react";

export default function ClassesPage() {
  const [classes, setClasses] = useState<any[]>([]);
  const [form, setForm] = useState({ className: "", section: "", academicYear: "2026" });
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  async function load() {
    try {
      const r = await fetch("/api/classes");
      const d = await r.json();
      setClasses(d.classes || []);
    } catch (err) {
      console.error(err);
    }
  }
  
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: "", text: "" });

    try {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Failed to add class");

      setMsg({ type: "success", text: "Class added successfully!" });
      setForm({ className: "", section: "", academicYear: "2026" });
      load();
    } catch (err: any) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete class?")) return;
    await fetch(`/api/classes/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Classes</h1>

      {msg.text && (
        <div className={`p-3 mb-4 rounded ${msg.type === "error" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
          {msg.text}
        </div>
      )}

      <form onSubmit={add} className="grid md:grid-cols-4 gap-2 bg-white p-3 rounded shadow mb-4">
        <input required placeholder="Class (e.g., 10)" value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} className="border p-2 rounded" />
        <input required placeholder="Section (e.g., C)" value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} className="border p-2 rounded" />
        <input required placeholder="Year (e.g., 2026)" value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} className="border p-2 rounded" />
        <button disabled={loading} className="bg-slate-800 text-white rounded disabled:opacity-50">
          {loading ? "Adding..." : "Add"}
        </button>
      </form>

      <div className="bg-white shadow rounded">
        <ul className="divide-y">
          {classes.length === 0 ? (
            <li className="p-4 text-center text-gray-500">No classes found.</li>
          ) : (
            classes.map((c) => (
              <li key={c._id} className="p-3 flex justify-between items-center">
                <span>Class {c.className}-{c.section} ({c.academicYear})</span>
                <button onClick={() => remove(c._id)} className="text-red-600 hover:underline">Delete</button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}