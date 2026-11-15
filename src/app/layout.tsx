import type { Metadata } from "next";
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
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
