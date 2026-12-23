import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Container, Icon, ImageLightboxModal } from "./components";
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
  const isEn = language === "en";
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

        {localizedEdu.length > 0 ? (
          <section className="pt-14 sm:pt-16">
            <h2 className="editorial-h2 mb-6">{t("exp_edu_title", "Education")}</h2>
            <div
              className="divide-y border-t border-b"
              style={{ borderColor: "var(--line)" }}
            >
              {localizedEdu.map((edu, idx) => (
                <div
                  key={edu.id || idx}
                  className="flex flex-col justify-between gap-2 py-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-base font-medium" style={{ color: "var(--ink)" }}>
                      {edu.degree}
                    </div>
                    <div className="text-sm" style={{ color: "var(--muted)" }}>
                      {edu.school}
                      {edu.score
                        ? ` · ${edu.scoreLabel ? `${edu.scoreLabel} ` : ""}${edu.score}`
                        : ""}
                    </div>
                    {edu.focus ? (
                      <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
                        {edu.focus}
                      </p>
                    ) : null}
                  </div>
                  <span className="shrink-0 text-sm tabular-nums" style={{ color: "var(--muted)" }}>
                    {edu.period}
                  </span>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {localizedCerts.length > 0 ? (
          <section className="pt-14 sm:pt-16">
            <h2 className="editorial-h2 mb-6">
              {t("edu_tab_certs", "Certifications")}
            </h2>
            <div
              className="divide-y border-t border-b"
              style={{ borderColor: "var(--line)" }}
            >
              {localizedCerts.map((cert, idx) => (
                <div
                  key={cert.id || cert.credentialId || idx}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="text-base font-medium" style={{ color: "var(--ink)" }}>
                      {cert.title}
                    </div>
                    <div className="text-sm" style={{ color: "var(--muted)" }}>
                      {[cert.issuer, cert.provider, cert.date].filter(Boolean).join(" · ")}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {cert.image ? (
                      <button
                        type="button"
                        onClick={() => setLightbox({ src: cert.image, alt: cert.title })}
                        className="editorial-btn-secondary text-xs"
                      >
                        <Icon name="eye" size={14} />
                        <span>{isEn ? "Preview" : "Pratinjau"}</span>
                      </button>
                    ) : null}
                    {cert.credentialUrl && cert.credentialUrl !== "#" ? (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-btn-secondary text-xs"
                      >
                        <span>{t("edu_view_credential", "Verify credential")}</span>
                        <Icon name="external-link" size={14} />
                      </a>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}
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
