"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || "Unable to process request.");
        return;
      }
      setMessage(
        data?.message ||
          "If an active account exists for this email, a password reset link has been sent."
      );
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-8 animate-fade-in">
      <div className="card-surface p-6 sm:p-8 space-y-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Account Recovery
          </span>
          <h1 className="text-2xl font-bold text-[#0B1F3A] mt-1">
            Forgot Password
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Enter your registered email and we&apos;ll send a 1-hour password reset link.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {error}
          </div>
        )}

        {message && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl text-sm font-bold bg-[#0B1F3A] text-white hover:bg-[#132B4C] disabled:opacity-50"
          >
            {submitting ? "Sending link..." : "Send Reset Link"}
          </button>
        </form>

        <p className="text-xs text-center text-slate-600 pt-2 border-t border-slate-100">
          <Link href="/login" className="font-bold text-emerald-600 hover:underline">
            ← Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
