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
      className="flex flex-1 items-center py-8 sm:py-16 md:block md:flex-none md:pt-24 md:pb-16 lg:pt-28 lg:pb-20"
    >
      <Container>
        <div className="max-w-4xl">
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
          </div>
        </div>
      </Container>
    </section>
  );
}
