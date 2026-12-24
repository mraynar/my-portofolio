import { Container } from "../ui/LayoutPrimitives";
import { Icon } from "../icons/Icon";
import { PERSONAL_INFO } from "../../data";
import { useLanguage } from "../../context/LanguageContext";
import { translateInfo } from "../../lib/translations";

const HERO_EN_TO_ID = {
  "A software engineer for real business needs.":
    "Software engineer untuk kebutuhan bisnis nyata.",
  "I'm Raynar, based in Indonesia with an Information Systems background. I learn how your business works, then build the web or mobile app it needs.":
    "Saya Raynar, berdomisili di Indonesia dengan latar belakang Sistem Informasi. Saya mempelajari cara kerja bisnis Anda, lalu membangun aplikasi web atau mobile yang dibutuhkan.",
};

export function HeroSection({ info: rawInfo = {} }) {
  const { language, t } = useLanguage();
  const isEn = language === "en";
  const info = isEn ? translateInfo(rawInfo, "en") : rawInfo;

  const hasCustomIdHeadline =
    info.heroHeadlineId && info.heroHeadlineId !== PERSONAL_INFO.heroHeadlineId;
  const hasCustomIdSupport =
    info.heroSubheadlineId &&
    info.heroSubheadlineId !== PERSONAL_INFO.heroSubheadlineId;

  const headline = isEn
    ? info.heroHeadlineEn || t("hero_headline")
    : hasCustomIdHeadline
      ? info.heroHeadlineId
      : HERO_EN_TO_ID[info.heroHeadlineEn] ||
        info.heroHeadlineId ||
        t("hero_headline");
  const supportText = isEn
    ? info.heroSubheadlineEn || t("hero_support")
    : hasCustomIdSupport
      ? info.heroSubheadlineId
      : HERO_EN_TO_ID[info.heroSubheadlineEn] ||
        info.heroSubheadlineId ||
        t("hero_support");
  const roleLabel = isEn
    ? info.heroMetaEn || "Web & Mobile Engineering"
    : info.heroMetaId || "Rekayasa Web & Mobile";
  const location = info.location || "Surabaya, Indonesia";

  const scrollToSection = (e, id) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `/#${id}`);
    }
  };

  return (
    <section
      id="top"
      className="flex flex-1 items-center py-10 sm:py-12 lg:py-16"
    >
      <Container>
        <div className="max-w-4xl">
          <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-[var(--muted)]">
            <span>{location}</span>
            <span aria-hidden="true" className="opacity-40">
              —
            </span>
            <span>{roleLabel}</span>
          </div>

          <h1 className="editorial-h1">{headline}</h1>
          <p className="editorial-prose mt-6 sm:mt-8">{supportText}</p>

          <div className="mt-9 grid grid-cols-2 gap-3.5 sm:mt-10 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
            <a
              href="/#contact"
              onClick={(e) => scrollToSection(e, "contact")}
              className="editorial-btn-primary w-full sm:w-auto"
            >
              {t("hero_start_cta", "Start a project")}
            </a>
            <a
              href="/#work"
              onClick={(e) => scrollToSection(e, "work")}
              className="editorial-btn-secondary w-full sm:w-auto"
            >
              {t("hero_view_work", "View work")}
            </a>
            {info.cvUrl ? (
              <a
                href={info.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="col-span-2 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-transparent px-4 text-sm font-medium text-[var(--muted)] transition-colors duration-150 hover:border-[var(--line)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)] sm:col-span-1 sm:justify-start"
              >
                <Icon name="file" size={15} />
                <span>{t("download_cv", "Download CV")}</span>
                <Icon name="arrow-up-right" size={14} />
              </a>
            ) : null}
          </div>

          <div className="mt-6 hidden sm:block">
            <a
              href="/#about"
              onClick={(e) => scrollToSection(e, "about")}
              className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-[var(--muted)] transition-colors duration-150 hover:text-[var(--ink)]"
            >
              <span>{isEn ? "Scroll to explore" : "Gulir untuk menjelajah"}</span>
              <Icon name="arrow-down" size={14} />
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
