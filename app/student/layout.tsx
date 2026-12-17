export const instant = false; // <-- ADD THIS AT THE VERY TOP

import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import Sidebar from "@/components/Sidebar";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user || user.role !== "student") redirect("/login");
  return (
    <div className="flex">
      <Sidebar role="student" />
      <section className="flex-1 p-6">{children}</section>
    </div>
  );
}