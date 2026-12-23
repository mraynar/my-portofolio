import { useState } from "react";
import { Link } from "react-router-dom";
import { Container, Section } from "../ui/LayoutPrimitives";
import { Icon } from "../icons/Icon";
import { useLanguage } from "../../context/LanguageContext";
import { translateExperience } from "../../lib/translations";
import { isInternshipExperience, isProgramExperience } from "../../data";

function OrgBadge({ exp }) {
  const [failed, setFailed] = useState(false);
  const showImg = Boolean(exp.logoUrl && String(exp.logoUrl).trim()) && !failed;
  const initials = String(exp.org || "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || "")
    .join("")
    .toUpperCase();

  return (
    <div
      className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border text-xs font-medium"
      style={{
        backgroundColor: showImg ? "#ffffff" : "var(--surface-alt)",
        borderColor: "var(--line)",
        color: "var(--muted)",
      }}
    >
      {showImg ? (
        <img
          src={exp.logoUrl}
          alt={exp.org || ""}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span>{initials || "-"}</span>
      )}
    </div>
  );
}

function ExperienceGroup({ title, count, items, expandedId, onToggle, isEn }) {
  if (items.length === 0) return null;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-4">
        <h3
          className="font-mono text-xs font-medium uppercase tracking-wider"
          style={{ color: "var(--muted)" }}
        >
          {title}
        </h3>
        <span
          className="font-mono text-xs tabular-nums"
          style={{ color: "var(--muted)" }}
        >
          {String(count).padStart(2, "0")}
        </span>
      </div>

      <div
        className="divide-y border-t border-b"
        style={{ borderColor: "var(--line)" }}
      >
        {items.map((rawExp, idx) => {
          const rowId = rawExp.id || `${title}-${idx}`;
          const exp = isEn ? translateExperience(rawExp, "en") : rawExp;
          const isOpen = expandedId === rowId;

          return (
            <div key={rowId}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => onToggle(isOpen ? null : rowId)}
                className="flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-4 rounded-md px-3 -mx-3 py-4 text-left transition-colors duration-150 hover:bg-[var(--surface-alt)]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <OrgBadge exp={exp} />
                  <div className="min-w-0">
                    <div
                      className="truncate text-base font-medium"
                      style={{ color: "var(--ink)" }}
                    >
                      {exp.role}
                    </div>
                    <div
                      className="truncate text-sm"
                      style={{ color: "var(--muted)" }}
                    >
                      {exp.org}
                    </div>
                    <div
                      className="mt-0.5 text-xs tabular-nums sm:hidden"
                      style={{ color: "var(--muted)" }}
                    >
                      {exp.period}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className="hidden text-sm tabular-nums sm:inline"
                    style={{ color: "var(--muted)" }}
                  >
                    {exp.period}
                  </span>
                  <Icon
                    name="chevron-down"
                    size={16}
                    className={`transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </div>
              </button>

              <div
                className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                  isOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div
                    className="border-t px-0 pb-5 pt-4 sm:pl-[50px]"
                    style={{ borderColor: "var(--line)" }}
                  >
                    {exp.summary ? (
                      <p className="editorial-prose text-sm">{exp.summary}</p>
                    ) : null}
                    {Array.isArray(exp.bullets) && exp.bullets.length > 0 ? (
                      <ul
                        className="mt-2 space-y-2 text-[15px] leading-relaxed"
                        style={{ color: "var(--muted)" }}
                      >
                        {exp.bullets.map((b, bIdx) => (
                          <li key={bIdx}>- {b}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ExperienceSection({ experience = [] }) {
  const { language, t } = useLanguage();
  const [expandedId, setExpandedId] = useState(null);
  const isEn = language === "en";
  const visibleExperience = (experience || []).filter(
    (e) => !e.status || String(e.status).toLowerCase() === "published"
  );

  if (visibleExperience.length === 0) return null;

  const professional = visibleExperience.filter(isInternshipExperience);
  const programs = visibleExperience.filter(
    (e) => !isInternshipExperience(e) && isProgramExperience(e)
  );
  const organizations = visibleExperience.filter(
    (e) => !isInternshipExperience(e) && !isProgramExperience(e)
  );

  return (
    <Section id="experience" bordered>
      <Container>
        <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <h2 className="editorial-h2">{t("exp_title", "Experience")}</h2>
            <p className="editorial-prose mt-3">
              {t(
                "exp_subtitle",
                "Internships, cohorts, and campus engineering roles across recent years."
              )}
            </p>
          </div>
          <Link
            to="/experience"
            className="editorial-btn-secondary w-full shrink-0 sm:w-fit"
          >
            <span>{t("exp_view_timeline", "Full experience")}</span>
            <Icon name="arrow-right" size={16} />
          </Link>
        </div>

        <div className="space-y-12">
          <ExperienceGroup
            title={t("exp_professional_title", "Professional & Internships")}
            count={professional.length}
            items={professional}
            expandedId={expandedId}
            onToggle={setExpandedId}
            isEn={isEn}
          />
          <ExperienceGroup
            title={t("exp_program_title", "Programs & Cohorts")}
            count={programs.length}
            items={programs}
            expandedId={expandedId}
            onToggle={setExpandedId}
            isEn={isEn}
          />
          <ExperienceGroup
            title={t("exp_org_title", "Organizations")}
            count={organizations.length}
            items={organizations}
            expandedId={expandedId}
            onToggle={setExpandedId}
            isEn={isEn}
          />
        </div>
      </Container>
    </Section>
  );
}
