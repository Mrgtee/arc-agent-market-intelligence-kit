import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arc Agent Market Intelligence Kit",
  description: "Starter kit for evidence-backed AI agent calls on Arc."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><nav className="nav"><Link href="/">Dashboard</Link><Link href="/sports">Sports</Link><Link href="/docs">Docs</Link></nav>{children}</body></html>;
}
