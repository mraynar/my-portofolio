import { Container, Section, MediaFrame } from "../ui/LayoutPrimitives";
import { useLanguage } from "../../context/LanguageContext";
import { translateEducation, translateInfo } from "../../lib/translations";

export function AboutSection({ info: rawInfo = {}, education = [] }) {
  const { language, t } = useLanguage();
  const isEn = language === "en";
  const info = isEn ? translateInfo(rawInfo, "en") : rawInfo;

  const mindset = isEn
    ? info.aboutBusinessMindset ||
      "Good software earns its keep when it removes manual friction, keeps data trustworthy, and helps a business serve customers faster."
    : info.aboutBusinessMindsetId ||
      "Perangkat lunak yang baik bernilai ketika ia menghilangkan hambatan manual, menjaga integritas data, dan mempercepat layanan bisnis.";

  const localizedEdu = education
    .filter((edu) => !edu.status || String(edu.status).toLowerCase() === "published")
    .map((edu) => (isEn ? translateEducation(edu, "en") : edu));

  return (
    <Section id="about" bordered>
      <Container>
        <div className="mb-12 max-w-2xl">
          <h2 className="editorial-h2">{t("about_title", "About")}</h2>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-stretch md:gap-12">
          <div className="md:col-span-5 md:flex">
            <MediaFrame
              src={info.avatar}
              alt={info.name || "Muhammad Raynar Hammam"}
              ratioClass="aspect-[4/3] sm:aspect-[4/5] md:aspect-auto md:h-full md:min-h-[420px]"
              fallbackLabel={info.name || "Muhammad Raynar Hammam"}
            />
          </div>

          <div className="space-y-8 md:col-span-7">
            <div className="space-y-4">
              {info.aboutP1 ? (
                <p className="editorial-prose" style={{ color: "var(--ink)" }}>
                  {info.aboutP1}
                </p>
              ) : null}
              {info.aboutP2 ? (
                <p className="editorial-prose">{info.aboutP2}</p>
              ) : null}
            </div>

            <div
              className="rounded-md border p-5 sm:p-6"
              style={{
                borderColor: "var(--line)",
                backgroundColor: "var(--surface-alt)",
              }}
            >
              <div
                className="mb-2 text-xs font-medium uppercase tracking-wider"
                style={{ color: "var(--muted)" }}
              >
                {t("about_mindset_label", "Business mindset")}
              </div>
              <p className="editorial-prose" style={{ color: "var(--ink)" }}>
                {mindset}
              </p>
            </div>

            {localizedEdu.length > 0 ? (
              <div className="space-y-3">
                <div
                  className="text-xs font-medium uppercase tracking-wider"
                  style={{ color: "var(--muted)" }}
                >
                  {t("about_education_label", "Education")}
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {localizedEdu.map((edu, idx) => (
                    <div
                      key={edu.id || idx}
                      className="flex flex-col justify-between gap-2 rounded-md border p-4 transition-colors duration-150 hover:border-[var(--ink)] sm:flex-row sm:items-center sm:p-5"
                      style={{
                        borderColor: "var(--line)",
                        backgroundColor: "var(--surface)",
                      }}
                    >
                      <div>
                        <div
                          className="text-sm font-medium"
                          style={{ color: "var(--ink)" }}
                        >
                          {edu.degree}
                        </div>
                        <div className="text-sm" style={{ color: "var(--muted)" }}>
                          {edu.school}
                          {edu.score
                            ? ` · ${edu.scoreLabel ? `${edu.scoreLabel} ` : ""}${edu.score}`
                            : ""}
                        </div>
                      </div>
                      <span
                        className="text-sm tabular-nums"
                        style={{ color: "var(--muted)" }}
                      >
                        {edu.period}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </Container>
    </Section>
  );
}
