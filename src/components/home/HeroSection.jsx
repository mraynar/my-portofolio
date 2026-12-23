import { Container } from "../ui/LayoutPrimitives";
import { Icon } from "../icons/Icon";
import { useLanguage } from "../../context/LanguageContext";

export function HeroSection({ info = {} }) {
  const { language, t } = useLanguage();
  const isEn = language === "en";

  const headline = isEn
    ? info.heroHeadlineEn || t("hero_headline")
    : t("hero_headline");
  const supportText = isEn
    ? info.heroSubheadlineEn || t("hero_support")
    : t("hero_support");
  const availability = isEn
    ? "Available for freelance & product builds"
    : "Tersedia untuk proyek freelance & produk";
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
      className="flex flex-1 items-center py-8 sm:py-12 lg:py-16"
    >
      <Container>
        <div className="max-w-4xl">
          <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-[var(--line)] bg-[var(--surface-alt)] px-3.5 py-1.5 text-xs font-medium text-[var(--muted)] sm:mb-7">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]"
            />
            <span>{availability}</span>
            <span aria-hidden="true" className="opacity-40">
              /
            </span>
            <span>{location}</span>
          </div>

          <h1 className="editorial-h1">{headline}</h1>
          <p className="editorial-prose mt-5 sm:mt-8">{supportText}</p>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-10 sm:flex sm:flex-wrap sm:items-center">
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
