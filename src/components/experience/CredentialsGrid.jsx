import { Icon } from "../icons/Icon";
import { useLanguage } from "../../context/LanguageContext";

export function CredentialsGrid({
  education = [],
  certifications = [],
  onPreviewCert,
}) {
  const { language, t } = useLanguage();
  const isEn = language === "en";

  return (
    <>
      {education.length > 0 ? (
        <section className="pt-14 sm:pt-16">
          <h2 className="editorial-h2 mb-6">{t("exp_edu_title", "Education")}</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {education.map((edu, idx) => (
              <div
                key={edu.id || idx}
                className="flex flex-col justify-between gap-3 rounded-md border p-5 transition-colors duration-150 hover:border-[var(--ink)] sm:p-6"
                style={{
                  borderColor: "var(--line)",
                  backgroundColor: "var(--surface)",
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="font-mono text-xs tabular-nums"
                      style={{ color: "var(--muted)" }}
                    >
                      {edu.period}
                    </span>
                    <Icon name="education" size={16} />
                  </div>
                  <div
                    className="mt-3 text-base font-medium"
                    style={{ color: "var(--ink)" }}
                  >
                    {edu.degree}
                  </div>
                  <div className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
                    {edu.school}
                  </div>
                </div>
                {edu.score || edu.focus ? (
                  <div
                    className="border-t pt-3 text-xs leading-relaxed"
                    style={{ borderColor: "var(--line)", color: "var(--muted)" }}
                  >
                    {[
                      edu.score
                        ? `${edu.scoreLabel ? `${edu.scoreLabel} ` : ""}${edu.score}`
                        : "",
                      edu.focus,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {certifications.length > 0 ? (
        <section className="pt-14 sm:pt-16">
          <h2 className="editorial-h2 mb-6">
            {t("edu_tab_certs", "Certifications")}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {certifications.map((cert, idx) => (
              <div
                key={cert.id || cert.credentialId || idx}
                className="flex flex-col justify-between gap-4 rounded-md border p-5 transition-colors duration-150 hover:border-[var(--ink)] sm:p-6"
                style={{
                  borderColor: "var(--line)",
                  backgroundColor: "var(--surface)",
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="rounded border px-2 py-0.5 font-mono text-[11px]"
                      style={{
                        borderColor: "var(--line)",
                        backgroundColor: "var(--surface-alt)",
                        color: "var(--ink)",
                      }}
                    >
                      {cert.issuer || cert.provider || "Credential"}
                    </span>
                    <span
                      className="font-mono text-xs tabular-nums"
                      style={{ color: "var(--muted)" }}
                    >
                      {cert.date}
                    </span>
                  </div>
                  <div
                    className="mt-3 text-base font-medium"
                    style={{ color: "var(--ink)" }}
                  >
                    {cert.title}
                  </div>
                  {cert.provider ? (
                    <div
                      className="mt-1 text-sm"
                      style={{ color: "var(--muted)" }}
                    >
                      {cert.provider}
                    </div>
                  ) : null}
                </div>

                {(cert.image || (cert.credentialUrl && cert.credentialUrl !== "#")) ? (
                  <div
                    className="flex flex-wrap items-center gap-2 border-t pt-4"
                    style={{ borderColor: "var(--line)" }}
                  >
                    {cert.image ? (
                      <button
                        type="button"
                        onClick={() =>
                          onPreviewCert?.({ src: cert.image, alt: cert.title })
                        }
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
                        <span>
                          {t("edu_view_credential", "Verify credential")}
                        </span>
                        <Icon name="external-link" size={14} />
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
