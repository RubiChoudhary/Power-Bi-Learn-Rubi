import React, { Suspense } from "react";
import type { Metadata } from "next";
import "@/styles/tokens.css";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { LearningProvider } from "@/context/LearningContext";
import { StudyTrackProvider } from "@/context/StudyTrackContext";
import { ToastProvider } from "@/context/ToastContext";
import { AppShell } from "@/components/layout/AppShell";

function getMetadataOrigin(): URL {
  const raw =
    process.env.APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");
  try {
    return new URL(raw);
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const metadata: Metadata = {
  metadataBase: getMetadataOrigin(),
  title: {
    default: "Learn Rubi | Never Give Up",
    template: "%s | Learn Rubi",
  },
  description:
    "Self-paced interactive learning platform for Data Analytics, Excel, SQL, Statistics, Python, Power BI, DAX, and Data Storytelling.",
  openGraph: {
    title: "Learn Rubi | Data Analytics & Power BI Mastery",
    description:
      "Self-paced interactive learning platform for Data Analytics, Excel, SQL, Statistics, Python, Power BI, DAX, and Data Storytelling.",
    type: "website",
    siteName: "Learn Rubi",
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
