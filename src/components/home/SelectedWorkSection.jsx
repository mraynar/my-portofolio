import { Link } from "react-router-dom";
import { Container, Section } from "../ui/LayoutPrimitives";
import { ProjectCard } from "../ui/ProjectCard";
import { Icon } from "../icons/Icon";
import { useLanguage } from "../../context/LanguageContext";

export function SelectedWorkSection({ projects = [], onOpenCaseStudy }) {
  const { t } = useLanguage();

  const published = projects.filter(
    (p) => !p.status || String(p.status).toLowerCase() === "published"
  );
  const featuredFirst = [
    ...published.filter((p) => p.featured),
    ...published.filter((p) => !p.featured),
  ];
  const selected = featuredFirst.slice(0, 4);

  if (selected.length === 0) return null;

  return (
    <Section id="work" bordered>
      <Container>
        <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-12 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <h2 className="editorial-h2">{t("work_title", "Selected work")}</h2>
            <p className="editorial-prose mt-3">
              {t(
                "work_subtitle",
                "A curated selection of web systems, mobile applications, and product builds."
              )}
            </p>
          </div>
          <Link
            to="/projects"
            className="editorial-btn-secondary w-full shrink-0 sm:w-fit"
          >
            <span>{t("work_view_all", "View all work")}</span>
            <Icon name="arrow-right" size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 md:gap-y-12">
          {selected.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpenCaseStudy={onOpenCaseStudy}
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}
