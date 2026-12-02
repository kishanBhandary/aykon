import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { MapPin, Sprout, TreePine } from "lucide-react";

async function ProjectsList() {
  await connection();

  if (!isDatabaseConfigured()) {
    return (
      <div className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-8 text-center">
        <TreePine className="mx-auto h-10 w-10 text-[#1b4332]" />
        <h2 className="mt-3 text-xl font-bold text-[#133124]">Database Connection Required</h2>
        <p className="mt-2 text-sm text-[#133124]">
          Approved tree plantation and environmental projects created in the Admin Dashboard will
          appear here automatically once PostgreSQL is connected.
        </p>
      </div>
    );
  }

  const projects = await prisma.project.findMany({
    where: { isApproved: true },
    include: {
      treePlantations: {
        where: { verified: true },
        orderBy: { plantationDate: "desc" },
        take: 3,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  if (projects.length === 0) {
    return (
      <div className="rounded-3xl border border-[#dcece3] bg-[#f7fcf8] p-8 text-center">
        <Sprout className="mx-auto h-10 w-10 text-[#1b4332]" />
        <h2 className="mt-3 text-xl font-bold text-[#133124]">No Approved Projects Published Yet</h2>
        <p className="mt-2 text-sm text-[#133124]">
          Administrators can publish verified tree plantation and environmental projects from the
          Admin Dashboard.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => {
        const pct =
          project.targetTrees > 0
            ? Math.min(100, Math.round((project.treesPlanted / project.targetTrees) * 100))
            : 0;
        return (
          <article
            key={project.id}
            className="flex flex-col justify-between rounded-3xl border border-[#dcece3] bg-white p-6 shadow-sm"
          >
            <div>
              {project.coverImageUrl && (
                <img
                  src={project.coverImageUrl}
                  alt={project.title}
                  className="mb-4 h-44 w-full rounded-2xl object-cover"
                />
              )}
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#e9f5ec] px-3 py-1 text-xs font-bold text-[#1b4332]">
                  {project.category}
                </span>
                <span className="text-xs font-bold uppercase text-[#40916c]">{project.status}</span>
              </div>
              <h2 className="mt-3 text-xl font-bold text-[#133124]">{project.title}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#1b4332]">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {project.location}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#133124]">{project.description}</p>

              {project.targetTrees > 0 && (
                <div className="mt-4">
                  <div className="flex justify-between text-xs font-bold text-[#1b4332]">
                    <span>{project.treesPlanted.toLocaleString("en-IN")} trees planted</span>
                    <span>Goal: {project.targetTrees.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#e9f5ec]">
                    <div
                      className="h-full rounded-full bg-[#1b4332]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )}

              {project.treePlantations.length > 0 && (
                <div className="mt-4 border-t border-[#e9f5ec] pt-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1b4332]">
                    Recent Verified Drives
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#133124]">
                    {project.treePlantations.map((tp) => (
                      <li key={tp.id}>
                        • {tp.treesCount} trees ({tp.species.join(", ")}) — {tp.location}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-6 pt-2">
              <Link
                href={`/donate?projectId=${project.id}`}
                className="inline-flex w-full items-center justify-center rounded-full bg-[#1b4332] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#245940]"
              >
                Support This Project
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <PageShell
      badge="Tree Plantation & Environment"
      title="Approved Environmental Projects"
      subtitle="Transparent, verified plantation records, species diversity, and ecological restoration progress."
    >
      <Suspense fallback={<p className="text-sm text-[#1b4332]">Loading approved projects...</p>}>
        <ProjectsList />
      </Suspense>
    </PageShell>
  );
}
