import Link from "next/link";
export const instant = false;
export default function Home() {
  return (
    <main className="p-8 max-w-3xl mx-auto text-center">
      <h1 className="text-3xl font-bold mb-4">Student Assignment & Performance Tracker</h1>
      <p className="text-gray-600 mb-6">Manage assignments, submissions and evaluations.</p>
      <div className="flex gap-3 justify-center">
        <Link href="/login" className="bg-slate-800 text-white px-5 py-2 rounded">Login</Link>
        <Link href="/register" className="border px-5 py-2 rounded">Register</Link>
      </div>
    </main>
  );
}