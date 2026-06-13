import Link from "next/link";
import type { Project } from "../model";
import { ProjectStatusBadge } from "./project-status-badge";
import { formatJalaliDate } from "@/lib/jalali/format";
import { projectsCopy } from "../copy";

interface ProjectListItemProps {
  project: Project;
}

export function ProjectListItem({ project }: ProjectListItemProps) {
  return (
    <Link
      href={`/projects/${encodeURIComponent(project.name)}`}
      className="block rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-surface-subtle"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-text">{project.project_name}</span>
            <ProjectStatusBadge status={project.status} />
          </div>
          <p className="mt-1 text-sm text-text-muted">{project.name}</p>
          {project.customer && (
            <p className="mt-1 text-xs text-text-soft">مشتری: {project.customer}</p>
          )}
        </div>
        <div className="text-left">
          {project.percent_complete !== undefined && (
            <p className="text-sm font-semibold text-text">{project.percent_complete}%</p>
          )}
          {project.expected_end_date && (
            <p className="mt-0.5 text-xs text-text-soft">
              {formatJalaliDate(project.expected_end_date)}
            </p>
          )}
        </div>
      </div>
      <div className="mt-2 flex items-center gap-3 text-xs text-text-soft">
        {project.project_type && <span>{project.project_type}</span>}
        {project.company && <span>· {project.company}</span>}
        {project.priority && (
          <span>· اولویت: {projectsCopy.project.priorities[project.priority] ?? project.priority}</span>
        )}
      </div>
    </Link>
  );
}
