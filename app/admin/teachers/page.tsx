"use client";
import { useEffect, useState } from "react";

export default function TeachersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  async function load() {
    try {
      const r = await fetch(`/api/users?role=teacher&search=${search}`);
      const d = await r.json();
      setUsers(d.users || []);
    } catch (err) {
      console.error(err);
    }
  }
  
  useEffect(() => { load(); }, [search]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: "", text: "" });

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, role: "teacher" }),
      });
      
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Failed to add teacher");

      setMsg({ type: "success", text: "Teacher added successfully!" });
      setForm({ name: "", email: "", password: "" });
      load();
    } catch (err: any) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this teacher?")) return;
    await fetch(`/api/users/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">View All Teachers</h1>
      
      {msg.text && (
        <div className={`p-3 mb-4 rounded ${msg.type === "error" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
          {msg.text}
        </div>
      )}

      {/* Add Teacher Form */}
      <form onSubmit={add} className="grid md:grid-cols-4 gap-2 bg-white p-3 rounded shadow mb-6">
        <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border p-2 rounded" />
        <input required type="email" placeholder="Email (must be unique)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="border p-2 rounded" />
        <input required type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="border p-2 rounded" />
        <button disabled={loading} className="bg-slate-800 text-white rounded disabled:opacity-50">
          {loading ? "Adding..." : "Add Teacher"}
        </button>
      </form>

      {/* Search Bar */}
      <div className="mb-3">
        <input 
          placeholder="Search teachers by name or email..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
          className="border p-2 rounded w-full md:w-80" 
        />
      </div>
      
      {/* Teachers Table */}
      <div className="bg-white shadow rounded overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-200">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan={4} className="p-4 text-center text-gray-500">No teachers found.</td></tr>
            ) : (
              users.map((u) => (
                <tr key={u._id} className="border-t hover:bg-gray-50">
                  <td className="p-3 font-medium">{u.name}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${u.isActive ? "bg-green-200 text-green-800" : "bg-red-200 text-red-800"}`}>
                      {u.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-3">
                    <button onClick={() => remove(u._id)} className="text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}