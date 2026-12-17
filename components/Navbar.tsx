"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SessionUser } from "@/types";

export default function Navbar({ user }: { user: SessionUser | null }) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <nav className="bg-slate-800 text-white px-4 py-3 flex items-center justify-between">
      <Link href="/" className="font-bold">Assignment Tracker</Link>
      <div className="flex items-center gap-4 text-sm">
        {user ? (
          <>
            <span>{user.name} ({user.role})</span>
            <button onClick={logout} className="bg-red-500 px-3 py-1 rounded">Logout</button>
          </>
        ) : (
          <>
            <Link href="/login">Login</Link>
            <Link href="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}