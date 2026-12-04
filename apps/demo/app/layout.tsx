import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Unsys Canvas",
  description: "Local Excalidraw work board with AI command actions.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
