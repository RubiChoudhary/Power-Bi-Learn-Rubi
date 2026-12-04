"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { apiClient, getApiErrorMessage } from "@/lib/apiClient";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const { refreshSession } = useAuth();

  const [status, setStatus] = useState<"idle" | "verifying" | "verified" | "error">(
    token ? "verifying" : "idle"
  );
  const [message, setMessage] = useState<string>(
    token ? "Verifying your email address..." : "Missing verification token."
  );

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();

    (async () => {
      try {
        await apiClient.post(
          "/api/auth/verify-email",
          { token },
          { signal: controller.signal, skipUnauthorizedHandler: true }
        );
        if (controller.signal.aborted) return;

        setStatus("verified");
        setMessage("Your email address has been verified.");
        await refreshSession();
      } catch (err) {
        if (!controller.signal.aborted) {
          setStatus("error");
          setMessage(
            getApiErrorMessage(err, "Verification link is invalid or expired.")
          );
        }
      }
    })();

    return () => {
      controller.abort();
    };
  }, [token, refreshSession]);

  return (
    <div className="max-w-md mx-auto py-8 animate-fade-in">
      <div className="card-surface p-6 sm:p-8 space-y-4 text-center">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
          Email Verification
        </span>
        <h1 className="text-2xl font-bold text-[#0B1F3A]">
          {status === "verified"
            ? "Email Verified"
            : status === "error"
            ? "Verification Failed"
            : "Checking Verification Link"}
        </h1>
        <p className="text-sm text-slate-600">{message}</p>

        <div className="pt-2 flex justify-center gap-3">
          <Link
            href="/login"
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white"
          >
            Go to Sign In
          </Link>
          <Link
            href="/"
            className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 text-slate-700"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-md mx-auto py-8 card-surface p-8 text-center text-sm text-slate-500">
          Loading verification...
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
