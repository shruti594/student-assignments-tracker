"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "@/lib/validation";
import { z } from "zod";
import Link from "next/link";

type Form = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(data: Form) {
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) return setError(json.error || "Failed");
    setMsg("Registered! Redirecting...");
    setTimeout(() => router.push("/login"), 1200);
  }

  return (
    <main className="max-w-md mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Register</h1>
      {error && <p className="text-red-500 mb-2">{error}</p>}
      {msg && <p className="text-green-600 mb-2">{msg}</p>}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 bg-white p-4 rounded shadow">
        <input {...register("name")} placeholder="Name" className="border p-2 w-full rounded" />
        {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
        <input {...register("email")} placeholder="Email" className="border p-2 w-full rounded" />
        {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
        <input type="password" {...register("password")} placeholder="Password" className="border p-2 w-full rounded" />
        {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
        <select {...register("role")} className="border p-2 w-full rounded">
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
          <option value="admin">Admin</option>
        </select>
        <input {...register("classname")} placeholder="Class (e.g. 10-A) for students" className="border p-2 w-full rounded" />
        <button disabled={loading} className="bg-slate-800 text-white w-full py-2 rounded">
          {loading ? "Registering..." : "Register"}
        </button>
      </form>
      <p className="mt-4 text-sm">
        Have account? <Link href="/login" className="text-blue-600 underline">Login</Link>
      </p>
    </main>
  );
}