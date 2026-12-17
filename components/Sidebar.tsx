"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links: Record<string, { href: string; label: string }[]> = {
  admin: [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/students", label: "Students" },
    { href: "/admin/teachers", label: "Teachers" },
    { href: "/admin/classes", label: "Classes" },
  ],
  teacher: [
    { href: "/teacher", label: "Dashboard" },
    { href: "/teacher/assignments", label: "Assignments" },
    { href: "/teacher/submissions", label: "Submissions" },
  ],
  student: [
    { href: "/student", label: "Dashboard" },
    { href: "/student/assignments", label: "Assignments" },
  ],
};

export default function Sidebar({ role }: { role: string }) {
  const pathname = usePathname();
  const items = links[role] || [];
  return (
    <aside className="w-56 bg-slate-100 min-h-screen p-4 hidden md:block">
      <ul className="space-y-2">
        {items.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className={`block px-3 py-2 rounded ${
                pathname === l.href ? "bg-slate-800 text-white" : "hover:bg-slate-200"
              }`}
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}