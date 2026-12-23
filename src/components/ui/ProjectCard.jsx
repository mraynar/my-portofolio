import { Icon } from "../icons/Icon";
import { MediaFrame } from "./LayoutPrimitives";
import { useLanguage } from "../../context/LanguageContext";
import { translateProject } from "../../lib/translations";

export function ProjectCard({ project: rawProject, onOpenCaseStudy }) {
  const { language, t } = useLanguage();
  const project =
    language === "en" ? translateProject(rawProject, "en") : rawProject;
  const typeLabel =
    project.projectType === "Client"
      ? t("type_client", "Client")
      : project.projectType === "Internship"
        ? t("type_internship", "Internship")
        : t("type_personal", "Personal");
  const summary = project.impact || project.problem || "";

  return (
    <article
      className="group flex flex-col overflow-hidden rounded-md border transition-colors duration-200 hover:border-[var(--ink)]"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--line)",
      }}
    >
      <button
        type="button"
        onClick={() => onOpenCaseStudy?.(rawProject)}
        className="flex h-full w-full cursor-pointer flex-col text-left"
      >
        <MediaFrame
          src={project.image}
          alt={project.title}
          fallbackLabel={project.title}
          bare
          imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
        <div
          className="flex flex-1 flex-col justify-between gap-4 border-t p-5 transition-colors duration-200 group-hover:bg-[var(--surface-alt)] sm:p-6"
          style={{ borderColor: "var(--line)" }}
        >
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider"
                  style={{
                    borderColor: "var(--ink)",
                    backgroundColor: "var(--ink)",
                    color: "var(--canvas)",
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
                className="inline-flex h-10 w-10 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border transition-colors duration-200 group-hover:border-[var(--ink)] group-hover:bg-[var(--ink)] group-hover:text-[var(--canvas)]"
                style={{ borderColor: "var(--line)", color: "var(--ink)" }}
                aria-hidden="true"
              >
                <Icon name="arrow-up-right" size={15} />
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

          {project.caseStudy?.role ? (
            <div
              className="border-t pt-3 text-xs"
              style={{ borderColor: "var(--line)", color: "var(--muted)" }}
            >
              {project.caseStudy.role}
            </div>
          ) : null}
        </div>
      </button>
    </article>
  );
}
