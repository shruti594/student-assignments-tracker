"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/lib/validation";
import { z } from "zod";
import Link from "next/link";

type Form = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(data: Form) {
    setLoading(true);
    setError("");
    
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      const text = await res.text();
      let json;
      
      try {
        json = JSON.parse(text);
      } catch (err) {
        setError("Server error. Please check the backend terminal.");
        setLoading(false);
        return;
      }

      if (!res.ok) {
        setError(json.error || "Login failed");
        setLoading(false);
        return;
      }

      // Force a hard reload to ensure cookies are applied and middleware/layouts pick up the session
      const role = json.user.role;
      window.location.href = role === "admin" ? "/admin" : role === "teacher" ? "/teacher" : "/student";
      
    } catch (err: any) {
      setError("Network error. Is the server running?");
      setLoading(false);
    }
  }

  return (
    <main className="max-w-md mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Login</h1>
      
      {error && <p className="text-red-500 mb-2 bg-red-100 p-2 rounded">{error}</p>}
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 bg-white p-4 rounded shadow">
        <div>
          <label className="block text-sm">Email</label>
          <input 
            {...register("email")} 
            className="border p-2 w-full rounded" 
            placeholder="admin@school.com"
          />
          {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
        </div>
        
        <div>
          <label className="block text-sm">Password</label>
          <input 
            type="password" 
            {...register("password")} 
            className="border p-2 w-full rounded" 
            placeholder="password123"
          />
          {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
        </div>
        
        <button 
          disabled={loading} 
          className="bg-slate-800 text-white w-full py-2 rounded disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
      
      <p className="mt-4 text-sm text-center">
        No account? <Link href="/register" className="text-blue-600 underline">Register</Link>
      </p>
    </main>
  );
}