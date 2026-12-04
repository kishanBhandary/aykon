"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Award, BookOpen, CheckCircle2, PlayCircle } from "lucide-react";

export type AcademyCourse = {
  id: string;
  title: string;
  description: string;
  instructor: string;
  category: string;
  durationLabel: string | null;
  materials: Array<{
    id: string;
    title: string;
    type: string;
    contentUrl: string;
  }>;
  enrollment: {
    id: string;
    progressPercent: number;
    completedMaterials: string[];
    certificateCode: string | null;
  } | null;
};

export function AcademyClient({
  courses,
  isLoggedIn,
}: {
  courses: AcademyCourse[];
  isLoggedIn: boolean;
}) {
  const [items, setItems] = useState(courses);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleEnroll(courseId: string) {
    setBusyId(courseId);
    setMessage(null);
    try {
      const res = await fetch("/api/academy/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Unable to enroll");
      } else {
        setItems((prev) =>
          prev.map((c) =>
            c.id === courseId
              ? {
                  ...c,
                  enrollment: {
                    id: data.enrollment.id,
                    progressPercent: data.enrollment.progressPercent,
                    completedMaterials: data.enrollment.completedMaterials || [],
                    certificateCode: data.enrollment.certificateCode,
                  },
                }
              : c
          )
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  async function markComplete(courseId: string, materialId: string) {
    setBusyId(materialId);
    try {
      const res = await fetch("/api/academy/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, materialId }),
      });
      const data = await res.json();
      if (res.ok) {
        setItems((prev) =>
          prev.map((c) =>
            c.id === courseId
              ? {
                  ...c,
                  enrollment: {
                    id: data.enrollment.id,
                    progressPercent: data.enrollment.progressPercent,
                    completedMaterials: data.enrollment.completedMaterials,
                    certificateCode: data.enrollment.certificateCode,
                  },
                }
              : c
          )
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-8 text-center">
        <BookOpen className="mx-auto h-10 w-10 text-[#1b4332]" />
        <h2 className="mt-3 text-xl font-bold text-[#133124]">Courses Coming Soon</h2>
        <p className="mt-2 text-sm text-[#133124]">
          New community learning courses, video lessons, and study materials from AYKON Academy
          will be available here shortly.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {message && (
        <p className="rounded-xl bg-[#e9f5ec] px-4 py-2.5 text-xs font-semibold text-[#1b4332]">
          {message}
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {items.map((course) => (
          <article
            key={course.id}
            className="flex flex-col justify-between rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#e9f5ec] px-3 py-1 text-xs font-bold text-[#1b4332]">
                  {course.category}
                </span>
                {course.durationLabel && (
                  <span className="text-xs font-semibold text-[#1b4332]">
                    {course.durationLabel}
                  </span>
                )}
              </div>
              <h2 className="mt-3 text-2xl font-bold text-[#133124]">{course.title}</h2>
              <p className="mt-1 text-xs font-semibold text-[#40916c]">
                Instructor: {course.instructor}
              </p>
              <p className="mt-3 text-sm text-[#133124]">{course.description}</p>

              {course.materials.length > 0 && (
                <div className="mt-5 space-y-2 border-t border-[#e9f5ec] pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1b4332]">
                    Lessons &amp; Materials ({course.materials.length})
                  </p>
                  {course.materials.map((mat) => {
                    const done = course.enrollment?.completedMaterials.includes(mat.id);
                    return (
                      <div
                        key={mat.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-[#f7fcf8] px-3 py-2 text-xs"
                      >
                        <a
                          href={mat.contentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 font-semibold text-[#1b4332] hover:underline"
                        >
                          <PlayCircle className="h-4 w-4 shrink-0" />
                          <span>
                            {mat.title} ({mat.type})
                          </span>
                        </a>
                        {course.enrollment && (
                          <button
                            type="button"
                            disabled={Boolean(done) || busyId === mat.id}
                            onClick={() => markComplete(course.id, mat.id)}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                              done
                                ? "bg-[#1b4332] text-white"
                                : "border border-[#1b4332] text-[#1b4332]"
                            }`}
                          >
                            {done ? "Completed" : "Mark Done"}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-6 border-t border-[#e9f5ec] pt-4">
              {!isLoggedIn ? (
                <Link
                  href="/auth/member/login?next=/academy"
                  className="inline-flex w-full items-center justify-center rounded-full bg-[#1b4332] px-5 py-2.5 text-xs font-bold text-white"
                >
                  Sign In to Enroll
                </Link>
              ) : course.enrollment ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-[#1b4332]">
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="h-4 w-4" />
                      Enrolled
                    </span>
                    <span>{course.enrollment.progressPercent}% Complete</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#e9f5ec]">
                    <div
                      className="h-full rounded-full bg-[#1b4332]"
                      style={{ width: `${course.enrollment.progressPercent}%` }}
                    />
                  </div>
                  {course.enrollment.certificateCode && (
                    <a
                      href={`/api/academy/certificate/${course.enrollment.id}/pdf`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#40916c] px-4 py-2 text-xs font-bold text-white"
                    >
                      <Award className="h-4 w-4" />
                      Download Completion Certificate
                    </a>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  disabled={busyId === course.id}
                  onClick={() => handleEnroll(course.id)}
                  className="w-full rounded-full bg-[#1b4332] px-5 py-2.5 text-xs font-bold text-white"
                >
                  {busyId === course.id ? "Enrolling..." : "Enroll in Course"}
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
