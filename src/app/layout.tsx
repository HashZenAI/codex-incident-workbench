import type { Metadata } from "next";
import { figtree, geist, geistMono } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Incident Workbench · HashZen",
  description:
    "An applied experiment in building developer workflows with the Codex harness.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${figtree.variable} ${geist.variable} ${geistMono.variable}`}
    >
      <body>
        <a className="skip-link" href="#workbench-content">
          Skip to workbench
        </a>
        {children}
      </body>
    </html>
  );
}
