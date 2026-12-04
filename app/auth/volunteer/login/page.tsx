"use client";

import React, { Suspense } from "react";
import { PageShell } from "@/components/PageShell";
import { PortalAuthCard } from "@/components/PortalAuthCard";
import { Award } from "lucide-react";

export default function VolunteerLoginPage() {
  return (
    <PageShell
      badge="Volunteer Portal"
      title="AYKON Volunteer Sign In & Sign Up"
      subtitle="Sign in or create your Volunteer account to join field drives, track hours, and download certificates."
    >
      <Suspense fallback={<p className="text-center text-sm text-[#1b4332]">Loading...</p>}>
        <PortalAuthCard
          portal="VOLUNTEER"
          title="Volunteer Portal"
          subtitle="Dedicated access for AYKON Foundation Trust (R) Volunteers."
          icon={Award}
          defaultRedirect="/volunteer/dashboard"
        />
      </Suspense>
    </PageShell>
  );
}
