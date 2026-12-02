import { Suspense } from "react";
import { connection } from "next/server";
import { PageShell } from "@/components/PageShell";
import { AcademyClient, type AcademyCourse } from "@/components/AcademyClient";
import { getCurrentUser } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

async function AcademyLoader() {
  await connection();
  const user = await getCurrentUser();

  let courses: AcademyCourse[] = [];
  if (isDatabaseConfigured()) {
    try {
      const dbCourses = await prisma.course.findMany({
        where: { isPublished: true },
        include: {
          materials: { orderBy: { sortOrder: "asc" } },
          enrollments: user ? { where: { userId: user.id } } : false,
        },
        orderBy: { createdAt: "desc" },
      });

      courses = dbCourses.map((c) => ({
        id: c.id,
        title: c.title,
        description: c.description,
        instructor: c.instructor,
        category: c.category,
        durationLabel: c.durationLabel,
        materials: c.materials.map((m) => ({
          id: m.id,
          title: m.title,
          type: m.type,
          contentUrl: m.contentUrl,
        })),
        enrollment:
          Array.isArray(c.enrollments) && c.enrollments[0]
            ? {
                id: c.enrollments[0].id,
                progressPercent: c.enrollments[0].progressPercent,
                completedMaterials: c.enrollments[0].completedMaterials,
                certificateCode: c.enrollments[0].certificateCode,
              }
            : null,
      }));
    } catch {
      courses = [];
    }
  }

  return <AcademyClient courses={courses} isLoggedIn={Boolean(user)} />;
}

export default function AcademyPage() {
  return (
    <PageShell
      badge="Education & Awareness"
      title="AYKON Academy"
      subtitle="Structured courses, video lessons, learning materials, and completion certificates for environmental stewardship and community leadership."
    >
      <Suspense fallback={<p className="text-sm text-[#1b4332]">Loading courses...</p>}>
        <AcademyLoader />
      </Suspense>
    </PageShell>
  );
}
