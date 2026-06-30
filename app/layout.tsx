import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Feed Unit & Petrol Pump Management Demo",
  description: "Demo dashboard for Feed Unit and Petrol Pump management system",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
