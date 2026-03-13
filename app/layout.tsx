import type { Metadata } from "next";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "RunCoach — Marathon Training",
  description: "Your personal marathon running coach",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-stone-50">
        <Nav />
        <main className="max-w-4xl mx-auto px-5 py-6">{children}</main>
      </body>
    </html>
  );
}
