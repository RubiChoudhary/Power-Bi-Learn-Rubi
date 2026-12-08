import React, { Suspense } from "react";
import type { Metadata } from "next";
import { requirePageAuth } from "@/server/auth/guards";
import { ProfileClient } from "@/components/auth/ProfileClient";

export const metadata: Metadata = {
  title: "Profile & Settings",
  robots: { index: false, follow: false },
};

async function ProfileServerGate() {
  const user = await requirePageAuth("/profile");
    //new changes
  return (
    <ProfileClient
      initialUser={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        emailVerifiedAt: user.emailVerifiedAt
          ? user.emailVerifiedAt.toISOString()
          : null,
        createdAt: user.createdAt.toISOString(),
        profile: user.profile,
        preference: user.preference,
      }}
    />
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto card-surface p-8 text-center text-sm text-slate-500">
          Loading profile...
        </div>
      }
    >
      <ProfileServerGate />
    </Suspense>
  );
}
