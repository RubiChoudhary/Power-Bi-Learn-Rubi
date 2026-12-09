import React, { Suspense } from "react";
import type { Metadata } from "next";
import "@/styles/tokens.css";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { LearningProvider } from "@/context/LearningContext";
import { StudyTrackProvider } from "@/context/StudyTrackContext";
import { ToastProvider } from "@/context/ToastContext";
import { AppShell } from "@/components/layout/AppShell";
import { getSiteOrigin } from "@/lib/siteUrl";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteOrigin()),
  title: {
    default: "Skill Bloom | Data Analytics & Power BI Learning",
    template: "%s | Skill Bloom",
  },
  description:
    "Self-paced interactive learning platform for Data Analytics, Excel, SQL, Statistics, Python, Power BI, DAX, and Data Storytelling.",
  keywords: [
    "data analytics learning",
    "Power BI",
    "Excel",
    "SQL",
    "statistics",
    "Python",
    "DAX",
    "data storytelling",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: "Skill Bloom | Data Analytics & Power BI Mastery",
    description:
      "Self-paced interactive learning platform for Data Analytics, Excel, SQL, Statistics, Python, Power BI, DAX, and Data Storytelling.",
    type: "website",
    siteName: "Skill Bloom",
  },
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
        <ToastProvider>
          <AuthProvider>
            <StudyTrackProvider>
              <LearningProvider>
                <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
                  <AppShell>{children}</AppShell>
                </Suspense>
              </LearningProvider>
            </StudyTrackProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
