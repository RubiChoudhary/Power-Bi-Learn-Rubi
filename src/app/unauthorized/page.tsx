import React from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Access Restricted",
  robots: { index: false, follow: false },
};

export default function UnauthorizedPage() {
  return (
    <div className="max-w-lg mx-auto py-12 animate-fade-in">
      <div className="card-surface p-8 text-center space-y-4">
        <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
          403 • Access Restricted
        </span>
        <h1 className="text-2xl font-bold text-[#0B1F3A]">
          You Do Not Have Permission
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Your current account role does not allow access to this workspace. If you believe this is an error, contact a platform Administrator.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white hover:bg-[#132B4C]"
          >
            Back to Dashboard
          </Link>
          <Link
            href="/profile"
            className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            View My Profile
          </Link>
        </div>
      </div>
    </div>
  );
}
