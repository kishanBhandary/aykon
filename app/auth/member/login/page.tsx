"use client";

import React, { Suspense } from "react";
import { PageShell } from "@/components/PageShell";
import { PortalAuthCard } from "@/components/PortalAuthCard";
import { Users } from "lucide-react";

export default function MemberLoginPage() {
  return (
    <PageShell
      badge="Member Portal"
      title="AYKON Member Sign In & Sign Up"
      subtitle="Sign in or create your Member account to view your membership card, membership plans, and receipts."
    >
      <Suspense fallback={<p className="text-center text-sm text-[#1b4332]">Loading...</p>}>
        <PortalAuthCard
          portal="MEMBER"
          title="Member Portal"
          subtitle="Dedicated access for AYKON Foundation Trust (R) Members."
          icon={Users}
          defaultRedirect="/member"
        />
      </Suspense>
    </PageShell>
  );
}
