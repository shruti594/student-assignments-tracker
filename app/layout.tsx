export const instant = false;

import "./globals.css";
import { getSessionUser } from "@/lib/auth";
import Navbar from "@/components/Navbar";

export const metadata = { title: "Student Assignment Tracker" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen">
        <Navbar user={user} />
        {children}
      </body>
    </html>
  );
}