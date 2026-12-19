import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Content Tracker",
  description:
    "Content pipeline and engagement insights for thecypher_hq, a tech and security Instagram page.",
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
