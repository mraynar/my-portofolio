import { useState, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { Container, Pagination, Icon } from "./components";
import { ProjectCard } from "./components/ui/ProjectCard";
import { PROJECTS } from "./data";
import { useLanguage } from "./context/LanguageContext";
import { translateProject } from "./lib/translations";

export default function ProjectPage({
  onOpenCaseStudy,
  projects = PROJECTS,
}) {
  const { t, language } = useLanguage();
  const isEn = language === "en";
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const gridRef = useRef(null);
  const pageSize = 4;

  const handlePageChange = (nextPage) => {
    setCurrentPage(nextPage);
    window.requestAnimationFrame(() => {
      if (!gridRef.current) return;
      const top = gridRef.current.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    });
  };

  const publishedProjects = useMemo(() => {
    return (projects || [])
      .filter((p) => !p.status || String(p.status).toLowerCase() === "published")
      .map((p) => translateProject(p, language));
  }, [projects, language]);

  const filterOptions = [
    { key: "ALL", label: isEn ? "All" : "Semua" },
    { key: "Personal", label: t("type_personal", "Personal") },
    { key: "Client", label: t("type_client", "Client") },
    { key: "Internship", label: t("type_internship", "Internship") },
    { key: "Organization", label: t("type_organization", "Organization") },
  ];

  const filtered =
    activeFilter === "ALL"
      ? publishedProjects
      : publishedProjects.filter((p) => p.projectType === activeFilter);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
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

          <h1 className="editorial-h1">{t("nav_work", "Work")}</h1>
          <p className="editorial-prose mt-5">
            {t(
              "project_page_desc",
              "Web platforms, cross-platform mobile applications, and operational software."
            )}
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            {filterOptions.map((opt) => {
              const isActive = activeFilter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setActiveFilter(opt.key);
                    setCurrentPage(1);
                  }}
                  aria-pressed={isActive}
                  className="inline-flex min-h-[44px] min-w-[64px] cursor-pointer items-center justify-center rounded-md border px-4 text-sm font-medium transition-colors duration-150"
                  style={{
                    backgroundColor: isActive ? "var(--ink)" : "transparent",
                    color: isActive ? "var(--canvas)" : "var(--ink)",
                    borderColor: isActive ? "var(--ink)" : "var(--line)",
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {paginated.length === 0 ? (
          <div className="py-20 text-center">
            <p className="editorial-prose mx-auto">
              {isEn
                ? "No published projects in this category yet."
                : "Belum ada proyek terbit pada kategori ini."}
            </p>
          </div>
        ) : (
          <>
            <div ref={gridRef} className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2">
              {paginated.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onOpenCaseStudy={onOpenCaseStudy}
                />
              ))}
            </div>

            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filtered.length}
              itemsPerPage={pageSize}
              onPageChange={handlePageChange}
              itemLabel={isEn ? "projects" : "proyek"}
            />
          </>
        )}
      </Container>
    </div>
  );
}
