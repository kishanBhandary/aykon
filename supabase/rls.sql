-- =============================================================================
-- AYKON FOUNDATION TRUST (R) - Supabase Row Level Security (RLS) Policies
-- Apply this SQL in the Supabase SQL Editor after running Prisma migrations.
-- Note: Server-side Prisma using the database connection string bypasses RLS
-- only if using the postgres role; these policies protect direct Supabase
-- PostgREST / client queries and Storage buckets.
-- =============================================================================

-- Enable RLS on user-scoped & sensitive tables
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Member" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Membership" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Volunteer" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Donation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Payment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Receipt" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "EventRegistration" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Enrollment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Notification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ContactMessage" ENABLE ROW LEVEL SECURITY;

-- Publicly readable tables (approved/published content only)
ALTER TABLE "Project" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TreePlantation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Campaign" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Event" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Gallery" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ImpactReport" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Course" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CourseMaterial" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Announcement" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LuckyDraw" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LuckyDrawTicket" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "WomenSafetyCase" ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current auth user is ADMIN
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM "User"
    WHERE "supabaseId" = auth.uid()::text
      AND "role" = 'ADMIN'
      AND "isActive" = true
  );
$$;

-- User policies
CREATE POLICY "Users can view own profile" ON "User"
  FOR SELECT USING ("supabaseId" = auth.uid()::text OR public.is_admin());

CREATE POLICY "Users can update own safe fields" ON "User"
  FOR UPDATE USING ("supabaseId" = auth.uid()::text OR public.is_admin());

-- Member & Membership policies
CREATE POLICY "Members view own record" ON "Member"
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM "User" u WHERE u.id = "Member"."userId" AND u."supabaseId" = auth.uid()::text)
    OR public.is_admin()
  );

CREATE POLICY "Memberships view own record" ON "Membership"
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM "Member" m
      JOIN "User" u ON u.id = m."userId"
      WHERE m.id = "Membership"."memberId" AND u."supabaseId" = auth.uid()::text
    )
    OR public.is_admin()
  );

-- Volunteer policies
CREATE POLICY "Volunteers view own record" ON "Volunteer"
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM "User" u WHERE u.id = "Volunteer"."userId" AND u."supabaseId" = auth.uid()::text)
    OR public.is_admin()
  );

-- Donations, Payments & Receipts
CREATE POLICY "Donors view own donations" ON "Donation"
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM "User" u WHERE u.id = "Donation"."userId" AND u."supabaseId" = auth.uid()::text)
    OR public.is_admin()
  );

CREATE POLICY "Admins only for raw Payment records" ON "Payment"
  FOR ALL USING (public.is_admin());

CREATE POLICY "Donors view own receipts" ON "Receipt"
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM "Donation" d
      JOIN "User" u ON u.id = d."userId"
      WHERE d.id = "Receipt"."donationId" AND u."supabaseId" = auth.uid()::text
    )
    OR public.is_admin()
  );

-- Public content policies
CREATE POLICY "Public reads approved projects" ON "Project"
  FOR SELECT USING ("isApproved" = true OR public.is_admin());

CREATE POLICY "Public reads verified plantations" ON "TreePlantation"
  FOR SELECT USING ("verified" = true OR public.is_admin());

CREATE POLICY "Public reads published campaigns" ON "Campaign"
  FOR SELECT USING ("isPublished" = true OR public.is_admin());

CREATE POLICY "Public reads published events" ON "Event"
  FOR SELECT USING ("isPublished" = true OR public.is_admin());

CREATE POLICY "Public reads published gallery" ON "Gallery"
  FOR SELECT USING ("isPublished" = true OR public.is_admin());

CREATE POLICY "Public reads published impact reports" ON "ImpactReport"
  FOR SELECT USING ("isPublished" = true OR public.is_admin());

CREATE POLICY "Public reads published courses" ON "Course"
  FOR SELECT USING ("isPublished" = true OR public.is_admin());

CREATE POLICY "Public reads published announcements" ON "Announcement"
  FOR SELECT USING ("isPublished" = true OR public.is_admin());

CREATE POLICY "LuckyDraw admin controlled" ON "LuckyDraw"
  FOR SELECT USING (("isEnabled" = true AND "legalReviewChecked" = true) OR public.is_admin());

-- Notifications & Enrollments
CREATE POLICY "Users read own notifications" ON "Notification"
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM "User" u WHERE u.id = "Notification"."userId" AND u."supabaseId" = auth.uid()::text)
    OR public.is_admin()
  );

CREATE POLICY "Users read own enrollments" ON "Enrollment"
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM "User" u WHERE u.id = "Enrollment"."userId" AND u."supabaseId" = auth.uid()::text)
    OR public.is_admin()
  );

-- Audit logs strictly admin
CREATE POLICY "Admins only for AuditLog" ON "AuditLog"
  FOR ALL USING (public.is_admin());

-- Lucky Draw Tickets: donors read own tickets, admins read/manage all
CREATE POLICY "Donors read own lucky draw tickets" ON "LuckyDrawTicket"
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM "User" u WHERE u.id = "LuckyDrawTicket"."userId" AND u."supabaseId" = auth.uid()::text)
    OR public.is_admin()
  );

-- Women Safety Cases: admins only
CREATE POLICY "Admins only for WomenSafetyCase" ON "WomenSafetyCase"
  FOR ALL USING (public.is_admin());
