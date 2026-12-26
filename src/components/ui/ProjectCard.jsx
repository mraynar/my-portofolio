import { Icon } from "../icons/Icon";
import { MediaFrame } from "./LayoutPrimitives";
import { useLanguage } from "../../context/LanguageContext";
import { translateProject } from "../../lib/translations";
import { getProjectTypeLabel } from "../../lib/projectTypes";

export function ProjectCard({ project: rawProject, onOpenCaseStudy }) {
  const { language, t } = useLanguage();
  const project =
    language === "en" ? translateProject(rawProject, "en") : rawProject;
  const typeLabel = getProjectTypeLabel(project.projectType, t);
  const summary = project.impact || project.problem || "";

  return (
    <article className="group flex flex-col overflow-hidden rounded-md border border-[var(--line)] bg-[var(--surface)] transition-[border-color,transform] duration-200 ease-out hover:-translate-y-1 hover:border-[var(--ink)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <button
        type="button"
        onClick={() => onOpenCaseStudy?.(rawProject)}
        className="flex flex-1 w-full cursor-pointer flex-col text-left"
      >
        <MediaFrame
          src={project.image}
          alt={project.title}
          fallbackLabel={project.title}
          bare
          imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
        <div
          className="flex flex-1 w-full flex-col justify-between gap-4 border-t p-5 transition-colors duration-200 group-hover:bg-[var(--surface-alt)] sm:p-6"
          style={{ borderColor: "var(--line)" }}
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider"
                  style={{
                    borderColor: "var(--line)",
                    backgroundColor: "var(--surface-alt)",
                    color: "var(--ink)",
                  }}
                >
                  {typeLabel}
                </span>
                {project.year || project.caseStudy?.duration ? (
                  <span
                    className="font-mono text-xs tabular-nums"
                    style={{ color: "var(--muted)" }}
                  >
                    {project.year || project.caseStudy?.duration}
                  </span>
                ) : null}
              </div>

              <span
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-end transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                style={{ color: "var(--muted)" }}
                aria-hidden="true"
              >
                <Icon name="arrow-up-right" size={16} />
              </span>
            </div>

            <h3
              className="mt-2 text-lg font-medium tracking-tight group-hover:underline"
              style={{ color: "var(--ink)" }}
            >
              {project.title}
            </h3>

            {summary ? (
              <p
                className="mt-2 line-clamp-2 text-sm leading-relaxed"
                style={{ color: "var(--muted)" }}
              >
                {summary}
              </p>
            ) : null}
          </div>
        </div>
      </button>

      <div
        className="flex min-h-[45px] items-center justify-between gap-3 border-t px-5 py-3 text-xs sm:px-6"
        style={{ borderColor: "var(--line)", color: "var(--muted)" }}
      >
        <span className="truncate">{project.caseStudy?.role || ""}</span>
        {project.demoUrl ? (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] -my-2.5 shrink-0 items-center"
          >
            <span
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-opacity duration-150 hover:opacity-85"
              style={{
                backgroundColor: "var(--ink)",
                color: "var(--canvas)",
              }}
            >
              <span>{t("modal_visit_demo", "Open live demo")}</span>
              <Icon name="external-link" size={12} />
            </span>
          </a>
        ) : (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="inline-flex min-h-[44px] -my-2.5 shrink-0 cursor-not-allowed items-center"
          >
            <span
              className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium opacity-75"
              style={{
                borderColor: "var(--line)",
                backgroundColor: "var(--surface-alt)",
                color: "var(--muted)",
              }}
            >
              <Icon name="lock" size={12} />
              <span>{t("card_private_project", "Private project")}</span>
            </span>
          </button>
        )}
      </div>
    </article>
  );
}
