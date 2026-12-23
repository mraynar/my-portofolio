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

  return (
    <article className="group flex flex-col">
      <button
        type="button"
        onClick={() => onOpenCaseStudy?.(rawProject)}
        className="w-full cursor-pointer text-left"
      >
        <MediaFrame
          src={project.image}
          alt={project.title}
          fallbackLabel={project.title}
          className="transition-colors duration-200 group-hover:border-[var(--ink)]"
          imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
        <div className="mt-4 flex items-start justify-between gap-4">
          <div>
            <h3
              className="text-lg font-medium tracking-tight group-hover:underline"
              style={{ color: "var(--ink)" }}
            >
              {project.title}
            </h3>
            <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
              {[
                typeLabel,
                project.year || project.caseStudy?.duration,
                project.caseStudy?.role,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <span
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-end transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            style={{ color: "var(--muted)" }}
            aria-hidden="true"
          >
            <Icon name="arrow-up-right" size={16} />
          </span>
        </div>
      </button>
    </article>
  );
}
