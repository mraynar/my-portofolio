import { Container } from "../ui/LayoutPrimitives";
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
      className="pt-14 pb-12 sm:pt-24 sm:pb-16 lg:pt-28 lg:pb-20"
    >
      <Container>
        <div className="max-w-4xl">
          <h1 className="editorial-h1">{headline}</h1>
          <p className="editorial-prose mt-6 sm:mt-8">{supportText}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3 sm:mt-10">
            <a
              href="/#contact"
              onClick={(e) => scrollToSection(e, "contact")}
              className="editorial-btn-primary"
            >
              {t("hero_start_cta", "Start a project")}
            </a>
            <a
              href="/#work"
              onClick={(e) => scrollToSection(e, "work")}
              className="editorial-btn-secondary"
            >
              {t("hero_view_work", "View work")}
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
