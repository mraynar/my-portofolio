import { useState } from "react";
import { Icon } from "../icons/Icon";
import { MediaFrame } from "../ui/LayoutPrimitives";
import { useLanguage } from "../../context/LanguageContext";
import { translateProject, translateExperience } from "../../lib/translations";

export function SectionHeading({ title, titleAccent, subtitle }) {
  return (
    <div className="mb-10 max-w-2xl">
      <h2 className="editorial-h2">
        {title}
        {titleAccent ? ` ${titleAccent}` : ""}
      </h2>
      {subtitle ? <p className="editorial-prose mt-3">{subtitle}</p> : null}
    </div>
  );
}

export function TimelineSpine() {
  return null;
}

export const RoadTrack = TimelineSpine;

export function CareerPathwayBridge() {
  return null;
}

export function ScrollTopFab() {
  return null;
}

export function ProjectCard({ project: rawProject, onOpenCaseStudy }) {
  const { language, t } = useLanguage();
  const project = language === "en" ? translateProject(rawProject, "en") : rawProject;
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
              {[typeLabel, project.year || project.caseStudy?.duration, project.caseStudy?.role]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <span
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-end"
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

export const FeaturedHeroCard = ProjectCard;

export function ExpCard({ exp: rawExp }) {
  const [open, setOpen] = useState(false);
  const { language } = useLanguage();
  const exp = language === "en" ? translateExperience(rawExp, "en") : rawExp;

  return (
    <div className="border-b py-4" style={{ borderColor: "var(--line)" }}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-[48px] w-full items-center justify-between gap-4 text-left"
      >
        <div className="min-w-0">
          <div className="font-medium" style={{ color: "var(--ink)" }}>
            {exp.role}
          </div>
          <div className="text-sm" style={{ color: "var(--muted)" }}>
            {exp.org}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="text-sm tabular-nums" style={{ color: "var(--muted)" }}>
            {exp.period}
          </span>
          <Icon
            name="chevron-down"
            size={16}
            className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`}
          />
        </div>
      </button>

      {open ? (
        <div className="mt-3 space-y-2 pl-0 sm:pl-1">
          {exp.summary ? (
            <p className="editorial-prose text-sm">{exp.summary}</p>
          ) : null}
          {Array.isArray(exp.bullets) && exp.bullets.length > 0 ? (
            <ul className="space-y-1.5 text-sm" style={{ color: "var(--muted)" }}>
              {exp.bullets.map((b, idx) => (
                <li key={idx}>- {b}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
