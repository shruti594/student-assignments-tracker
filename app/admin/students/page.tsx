"use client";
import { useEffect, useState } from "react";

export default function StudentsPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "", classname: "" });
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  async function load() {
    try {
      const r = await fetch(`/api/users?role=student&search=${search}`);
      const d = await r.json();
      setUsers(d.users || []);
    } catch (err) {
      console.error(err);
    }
  }
  
  useEffect(() => { load(); }, [search]);

  async function addStudent(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: "", text: "" });

    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, role: "student" }),
      });
      
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Failed to add student");

      setMsg({ type: "success", text: "Student added successfully!" });
      setForm({ name: "", email: "", password: "", classname: "" });
      load();
    } catch (err: any) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }

  async function toggle(id: string, isActive: boolean) {
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      load();
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function editStudent(id: string, currentName: string, currentClass: string) {
    const newName = prompt("Enter new name:", currentName);
    if (newName === null) return;
    const newClass = prompt("Enter new class:", currentClass);
    if (newClass === null) return;

    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName, classname: newClass }),
      });
      if (!res.ok) throw new Error("Failed to update student");
      load();
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this student? This will also delete their submissions.")) return;
    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete student");
      load();
    } catch (err: any) {
      alert(err.message);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Students</h1>
      
      {msg.text && (
        <div className={`p-3 mb-4 rounded ${msg.type === "error" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
          {msg.text}
        </div>
      )}

      <form onSubmit={addStudent} className="grid md:grid-cols-5 gap-2 bg-white p-3 rounded shadow mb-4">
        <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border p-2 rounded" />
        <input required type="email" placeholder="Email (unique)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="border p-2 rounded" />
        <input required type="password" placeholder="Password (min 6)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="border p-2 rounded" />
        <input required placeholder="Class (e.g., 10-C)" value={form.classname} onChange={(e) => setForm({ ...form, classname: e.target.value })} className="border p-2 rounded" />
        <button disabled={loading} className="bg-slate-800 text-white rounded disabled:opacity-50">
          {loading ? "Adding..." : "Add"}
        </button>
      </form>

      <input placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} className="border p-2 rounded mb-3 w-full md:w-64" />
      
      <div className="bg-white shadow rounded overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-200">
            <tr><th className="p-2">Name</th><th>Email</th><th>Class</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan={5} className="p-4 text-center text-gray-500">No students found.</td></tr>
            ) : (
              users.map((u) => (
                <tr key={u._id} className="border-t">
                  <td className="p-2">{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.classname}</td>
                  <td>
                    <span className={`px-2 py-1 rounded text-xs ${u.isActive ? "bg-green-200 text-green-800" : "bg-red-200 text-red-800"}`}>
                      {u.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="space-x-2 p-2">
                    <button onClick={() => editStudent(u._id, u.name, u.classname)} className="text-green-600 hover:underline">Edit</button>
                    <button onClick={() => toggle(u._id, u.isActive)} className="text-blue-600 hover:underline">
                      {u.isActive ? "Deactivate" : "Activate"}
                    </button>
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