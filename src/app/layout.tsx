import type { Metadata } from "next";
import "@/styles/tokens.css";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { LearningProvider } from "@/context/LearningContext";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "Learn Rubi | Never Give Up",
  description:
    "Self-paced interactive learning platform for Data Analytics, Excel, SQL, Statistics, Python, Power BI, DAX, and Data Storytelling.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-full bg-[#F8FAFC] text-slate-900">
        <AuthProvider>
          <LearningProvider>
            <AppShell>{children}</AppShell>
          </LearningProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
