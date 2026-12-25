import { useEffect } from "react";
import { Icon } from "../icons/Icon";
import { MediaFrame } from "../ui/LayoutPrimitives";
import { useLanguage } from "../../context/LanguageContext";
import { getProjectTypeLabel } from "../../lib/projectTypes";
import { translateProject } from "../../lib/translations";

export function CaseStudyModal({ project: rawProject, onClose }) {
  const { language, t } = useLanguage();
  const isEn = language === "en";
  const project = rawProject
    ? isEn
      ? translateProject(rawProject, "en")
      : rawProject
    : null;

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!project) return null;

  const cs = project.caseStudy || {};
  const problemText = project.problem || cs.background;
  const roleText = cs.role || project.role || "Web & Mobile Developer";
  const solutionText = project.solution || cs.solution;
  const resultText = project.impact || cs.result || cs.impact || cs.keyResults;
  const typeLabel = getProjectTypeLabel(project.projectType, t);
  const archList = Array.isArray(cs.architecture)
    ? cs.architecture
    : cs.architecture
      ? [cs.architecture]
      : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-md border"
        style={{
          backgroundColor: "var(--canvas)",
          borderColor: "var(--line)",
          color: "var(--ink)",
        }}
      >
        <div
          className="flex shrink-0 items-start justify-between gap-4 border-b px-6 py-5 sm:px-8 sm:py-6"
          style={{
            backgroundColor: "var(--canvas)",
            borderColor: "var(--line)",
          }}
        >
          <div className="min-w-0">
            <div className="mb-1.5 text-sm" style={{ color: "var(--muted)" }}>
              {[typeLabel, project.year || cs.duration, project.label]
                .filter(Boolean)
                .join(" · ")}
            </div>
            <h2
              id="case-study-title"
              className="editorial-h2"
              style={{ fontSize: "clamp(1.5rem, 3.2vw, 2.25rem)" }}
            >
              {project.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("modal_close", "Close")}
            className="editorial-btn-secondary min-w-[44px] shrink-0 px-3"
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8 sm:py-7">
          <MediaFrame
            src={project.image}
            alt={project.title}
            fallbackLabel={project.title}
          />

        <div
          className="mt-8 divide-y border-t border-b"
          style={{ borderColor: "var(--line)" }}
        >
          <div className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-6">
            <h3 className="text-sm font-medium sm:col-span-3" style={{ color: "var(--muted)" }}>
              {t("modal_problem", "Problem")}
            </h3>
            <p className="editorial-prose sm:col-span-9" style={{ color: "var(--ink)" }}>
              {problemText}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-6">
            <h3 className="text-sm font-medium sm:col-span-3" style={{ color: "var(--muted)" }}>
              {t("modal_my_role", "My role")}
            </h3>
            <div className="sm:col-span-9">
              <p className="text-[17px] leading-[1.6]" style={{ color: "var(--ink)" }}>
                {roleText}
                {cs.client ? ` (${cs.client})` : ""}
              </p>
              {Array.isArray(project.badges) && project.badges.length > 0 ? (
                <div className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
                  {project.badges.join(" · ")}
                </div>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-6">
            <h3 className="text-sm font-medium sm:col-span-3" style={{ color: "var(--muted)" }}>
              {t("modal_solution", "Solution")}
            </h3>
            <div className="space-y-3 sm:col-span-9">
              <p className="editorial-prose" style={{ color: "var(--ink)" }}>
                {solutionText}
              </p>
              {archList.length > 0 ? (
                <ul className="space-y-1.5 text-sm" style={{ color: "var(--muted)" }}>
                  {archList.map((item, idx) => (
                    <li key={idx}>- {item}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-6">
            <h3 className="text-sm font-medium sm:col-span-3" style={{ color: "var(--muted)" }}>
              {t("modal_result", "Result")}
            </h3>
            <p className="editorial-prose sm:col-span-9" style={{ color: "var(--ink)" }}>
              {resultText}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm" style={{ color: "var(--muted)" }}>
            {project.repoNotice ? `${t("modal_repo_status", "Repository")}: ${project.repoNotice}` : ""}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {project.demoUrl ? (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-btn-primary"
              >
                <span>{t("modal_visit_demo", "Open live demo")}</span>
                <Icon name="external-link" size={16} />
              </a>
            ) : (
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="editorial-btn-secondary cursor-not-allowed opacity-70"
              >
                <Icon name="lock" size={15} />
                <span>{t("card_private_project", "Private project")}</span>
              </button>
            )}
            <button type="button" onClick={onClose} className="editorial-btn-secondary">
              {t("modal_close", "Close")}
            </button>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
