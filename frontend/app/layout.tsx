import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Students | Campus Desk",
  description: "A simple dashboard for managing student records.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
