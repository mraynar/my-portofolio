import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Container, Icon, ImageLightboxModal } from "./components";
import { CredentialsGrid } from "./components/experience/CredentialsGrid";
import {
  EXPERIENCE,
  EDUCATION,
  isInternshipExperience,
  isProgramExperience,
  sortExperiencesLatestFirst,
} from "./data";
import { useLanguage } from "./context/LanguageContext";
import {
  translateExperience,
  translateEducation,
  translateCertification,
} from "./lib/translations";

function ExperienceRowGroup({ title, items = [], onPreviewPhoto }) {
  const [openId, setOpenId] = useState(null);
  if (items.length === 0) return null;

  return (
    <section className="pt-14 sm:pt-16">
      <h2 className="editorial-h2 mb-6">{title}</h2>
      <div
        className="divide-y border-t border-b"
        style={{ borderColor: "var(--line)" }}
      >
        {items.map((exp, idx) => {
          const rowKey = exp.id || `${title}-${idx}`;
          const isOpen = openId === rowKey;
          return (
            <div key={rowKey}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : rowKey)}
                className="flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition-colors duration-150 hover:bg-[var(--surface-alt)]/50"
              >
                <div className="min-w-0">
                  <div className="text-base font-medium" style={{ color: "var(--ink)" }}>
                    {exp.role}
                  </div>
                  <div className="text-sm" style={{ color: "var(--muted)" }}>
                    {exp.org}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="hidden text-sm tabular-nums sm:inline" style={{ color: "var(--muted)" }}>
                    {exp.period}
                  </span>
                  <Icon
                    name="chevron-down"
                    size={16}
                    className={`transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`}
                  />
                </div>
              </button>

              {isOpen ? (
                <div
                  className="border-t py-4 sm:pl-2"
                  style={{ borderColor: "var(--line)" }}
                >
                  <div className="mb-2 text-xs tabular-nums sm:hidden" style={{ color: "var(--muted)" }}>
                    {exp.period}
                  </div>
                  {exp.summary ? (
                    <p className="editorial-prose text-sm">{exp.summary}</p>
                  ) : null}
                  {Array.isArray(exp.bullets) && exp.bullets.length > 0 ? (
                    <ul className="mt-2 space-y-1.5 text-[15px]" style={{ color: "var(--muted)" }}>
                      {exp.bullets.map((b, bIdx) => (
                        <li key={bIdx}>- {b}</li>
                      ))}
                    </ul>
                  ) : null}
                  {exp.photo ? (
                    <button
                      type="button"
                      onClick={() => onPreviewPhoto({ src: exp.photo, alt: exp.photoAlt || exp.role })}
                      className="editorial-btn-secondary mt-4 text-xs"
                    >
                      <Icon name="eye" size={14} />
                      <span>{exp.photoAlt || "Documentation photo"}</span>
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function ExperiencePage({
  experience = EXPERIENCE,
  education = EDUCATION,
  certifications = [],
}) {
  const { t, language } = useLanguage();
  const [lightbox, setLightbox] = useState(null);

  const isPublished = (item) =>
    !item?.status || String(item.status).toLowerCase() === "published";

  const localizedExp = useMemo(
    () =>
      sortExperiencesLatestFirst(
        (experience || [])
          .filter(isPublished)
          .map((e) => translateExperience(e, language))
      ),
    [experience, language]
  );

  const internships = localizedExp.filter(isInternshipExperience);
  const programs = localizedExp.filter(
    (e) => !isInternshipExperience(e) && isProgramExperience(e)
  );
  const organizations = localizedExp.filter(
    (e) => !isInternshipExperience(e) && !isProgramExperience(e)
  );

  const localizedEdu = useMemo(
    () =>
      (education || [])
        .filter(isPublished)
        .map((e) => translateEducation(e, language)),
    [education, language]
  );

  const localizedCerts = useMemo(
    () =>
      (certifications || [])
        .filter(isPublished)
        .map((c) => translateCertification(c, language)),
    [certifications, language]
  );

  return (
    <div className="pt-12 pb-20 sm:pt-20 sm:pb-28">
      <Container>
        <div
          className="border-b pb-10 sm:pb-14"
          style={{ borderColor: "var(--line)" }}
        >
          <Link
            to="/"
            className="mb-6 inline-flex min-h-[44px] items-center gap-2 text-sm hover:underline"
            style={{ color: "var(--muted)" }}
          >
            <Icon name="arrow-left" size={16} />
            <span>{t("not_found_home", "Back to home")}</span>
          </Link>

          <h1 className="editorial-h1">{t("exp_title", "Experience")}</h1>
          <p className="editorial-prose mt-5">
            {t(
              "exp_page_desc",
              "Internships, training cohorts, organizations, and verified certifications."
            )}
          </p>
        </div>

        <ExperienceRowGroup
          title={t("exp_internship_title", "Internships")}
          items={internships}
          onPreviewPhoto={setLightbox}
        />

        <ExperienceRowGroup
          title={t("exp_program_title", "Programs & Cohorts")}
          items={programs}
          onPreviewPhoto={setLightbox}
        />

        <ExperienceRowGroup
          title={t("exp_org_title", "Organizations")}
          items={organizations}
          onPreviewPhoto={setLightbox}
        />

        <CredentialsGrid
          education={localizedEdu}
          certifications={localizedCerts}
          onPreviewCert={setLightbox}
        />
      </Container>

      {lightbox ? (
        <ImageLightboxModal
          src={lightbox.src}
          alt={lightbox.alt}
          onClose={() => setLightbox(null)}
        />
      ) : null}
    </div>
  );
}
