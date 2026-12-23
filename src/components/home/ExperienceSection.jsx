import { useState } from "react";
import { Link } from "react-router-dom";
import { Container, Section } from "../ui/LayoutPrimitives";
import { Icon } from "../icons/Icon";
import { useLanguage } from "../../context/LanguageContext";
import { translateExperience } from "../../lib/translations";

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
      className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded border text-xs font-medium"
      style={{
        backgroundColor: "var(--surface-alt)",
        borderColor: "var(--line)",
        color: "var(--muted)",
      }}
    >
      {showImg ? (
        <img
          src={exp.logoUrl}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="mono-logo-mark mono-logo-invert h-5 w-5 object-contain"
        />
      ) : (
        <span>{initials || "-"}</span>
      )}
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

        <div
          className="divide-y border-t border-b"
          style={{ borderColor: "var(--line)" }}
        >
          {visibleExperience.map((rawExp, idx) => {
            const rowId = rawExp.id || `exp-${idx}`;
            const exp = isEn ? translateExperience(rawExp, "en") : rawExp;
            const isOpen = expandedId === rowId;

            return (
              <div key={rowId}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedId(isOpen ? null : rowId)}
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
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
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
      </Container>
    </Section>
  );
}
