import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { NAV_LINKS } from "../../data";
import { useLanguage } from "../../context/LanguageContext";
import { Icon } from "../icons/Icon";
import { Container } from "../ui/LayoutPrimitives";

export function Navbar({ dark, toggleDark, info = {} }) {
  const { pathname, hash } = useLocation();
  const routeKey = `${pathname}${hash}`;
  const [openRouteKey, setOpenRouteKey] = useState(null);
  const [activeSection, setActiveSection] = useState("");
  const [scrollProgress, setScrollProgress] = useState(0);
  const mobileOpen = openRouteKey === routeKey;
  const navigate = useNavigate();
  const { language, toggleLanguage, t } = useLanguage();
  const isEn = language === "en";
  const brandName = info.shortName || "Muhammad Raynar";

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/") return undefined;
    const ids = ["about", "work", "experience", "contact", "connect"];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target?.id) setActiveSection(visible.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onEsc = (e) => {
      if (e.key === "Escape") setOpenRouteKey(null);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [mobileOpen]);

  const handleAnchor = (e, href) => {
    if (!href.startsWith("/#")) return;
    const id = href.slice(2);
    if (pathname === "/") {
      e.preventDefault();
      setOpenRouteKey(null);
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      window.history.replaceState(null, "", `/#${id}`);
    }
  };

  const handleBrandClick = (e) => {
    if (pathname === "/") {
      e.preventDefault();
      setOpenRouteKey(null);
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
      window.history.replaceState(null, "", "/");
    } else {
      navigate("/");
    }
  };

  return (
    <header
      className="sticky top-0 z-40 border-b transition-colors duration-150"
      style={{
        backgroundColor: "var(--canvas)",
        borderColor: "var(--line)",
        minHeight: "var(--nav-h)",
      }}
    >
      <Container className="flex min-h-[64px] items-center justify-between gap-4 sm:min-h-[72px]">
        <Link
          to="/"
          onClick={handleBrandClick}
          className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap text-[15px] font-medium tracking-tight"
          style={{ color: "var(--ink)" }}
        >
          {brandName}
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-2 md:flex lg:gap-5"
        >
          {NAV_LINKS.map((link) => {
            const label = isEn ? link.label : link.labelId;
            const active =
              (pathname === "/projects" && link.id === "work") ||
              (pathname === "/experience" && link.id === "experience") ||
              (pathname === "/" &&
                (activeSection === link.id ||
                  (!activeSection && hash === `#${link.id}`)));
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleAnchor(e, link.href)}
                className="group relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 text-sm transition-colors duration-150 hover:text-[var(--ink)]"
                style={{
                  color: active ? "var(--ink)" : "var(--muted)",
                  fontWeight: active ? 500 : 400,
                }}
              >
                <span>{label}</span>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute right-2 bottom-2 left-2 h-[1.5px] origin-left bg-current transition-transform duration-200 ease-out motion-reduce:transition-none ${
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={isEn ? "Switch to Indonesian" : "Ganti ke Bahasa Inggris"}
            className="inline-flex min-h-[44px] min-w-[52px] items-center justify-center rounded-md border border-[var(--line)] px-2.5 text-xs font-medium tracking-wide text-[var(--ink)] transition-colors duration-150 hover:border-[var(--ink)] hover:bg-[var(--surface-alt)]"
          >
            {isEn ? "EN" : "ID"}
          </button>

          <button
            type="button"
            onClick={toggleDark}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-[var(--line)] text-[var(--ink)] transition-colors duration-150 hover:border-[var(--ink)] hover:bg-[var(--surface-alt)]"
          >
            <Icon name={dark ? "sun" : "moon"} size={17} />
          </button>

          <a
            href="/#contact"
            onClick={(e) => handleAnchor(e, "/#contact")}
            className="editorial-btn-primary ml-1 shrink-0 whitespace-nowrap"
          >
            {t("nav_start_project", "Start a project")}
          </a>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={isEn ? "Switch to Indonesian" : "Ganti ke Bahasa Inggris"}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border text-xs font-medium"
            style={{ borderColor: "var(--line)", color: "var(--ink)" }}
          >
            {isEn ? "EN" : "ID"}
          </button>

          <button
            type="button"
            onClick={toggleDark}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border"
            style={{ borderColor: "var(--line)", color: "var(--ink)" }}
          >
            <Icon name={dark ? "sun" : "moon"} size={17} />
          </button>

          <button
            type="button"
            onClick={() => setOpenRouteKey(mobileOpen ? null : routeKey)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border transition-transform duration-150 active:scale-95 motion-reduce:transition-none"
            style={{ borderColor: "var(--line)", color: "var(--ink)" }}
          >
            <span className="flex h-4 w-4 flex-col items-center justify-center gap-[4px]" aria-hidden="true">
              <span
                className={`h-[1.5px] w-4 rounded-full bg-current transition-transform duration-200 ease-out motion-reduce:transition-none ${
                  mobileOpen ? "translate-y-[5.5px] rotate-45" : ""
                }`}
              />
              <span
                className={`h-[1.5px] w-4 rounded-full bg-current transition-all duration-150 ease-out motion-reduce:transition-none ${
                  mobileOpen ? "scale-x-0 opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`h-[1.5px] w-4 rounded-full bg-current transition-transform duration-200 ease-out motion-reduce:transition-none ${
                  mobileOpen ? "-translate-y-[5.5px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </Container>

      <div
        aria-hidden={!mobileOpen}
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none md:hidden ${
          mobileOpen
            ? "grid-rows-[1fr] border-t opacity-100"
            : "pointer-events-none grid-rows-[0fr] opacity-0"
        }`}
        style={{
          backgroundColor: "var(--canvas)",
          borderColor: "var(--line)",
        }}
      >
        <div className="overflow-hidden">
          <div className="flex flex-col gap-1 px-5 py-5">
            {NAV_LINKS.map((link, idx) => (
              <a
                key={link.id}
                href={link.href}
                tabIndex={mobileOpen ? 0 : -1}
                onClick={(e) => handleAnchor(e, link.href)}
                className={`flex min-h-[44px] items-center justify-between rounded-md px-2 -mx-2 text-base font-medium transition-all duration-200 ease-out hover:bg-[var(--surface-alt)] motion-reduce:transition-none ${
                  mobileOpen ? "translate-y-0 opacity-100" : "-translate-y-1.5 opacity-0"
                }`}
                style={{
                  color: "var(--ink)",
                  transitionDelay: mobileOpen ? `${idx * 30}ms` : "0ms",
                }}
              >
                <span>{isEn ? link.label : link.labelId}</span>
                <Icon name="arrow-up-right" size={14} className="opacity-40" />
              </a>
            ))}
            <a
              href="/#contact"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={(e) => handleAnchor(e, "/#contact")}
              className={`editorial-btn-primary mt-3 w-full transition-all duration-200 ease-out motion-reduce:transition-none ${
                mobileOpen ? "translate-y-0 opacity-100" : "-translate-y-1.5 opacity-0"
              }`}
              style={{
                transitionDelay: mobileOpen ? `${NAV_LINKS.length * 30}ms` : "0ms",
              }}
            >
              {t("nav_start_project", "Start a project")}
            </a>
          </div>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-[1.5px] origin-left opacity-40"
        style={{
          backgroundColor: "var(--ink)",
          transform: `scaleX(${scrollProgress})`,
        }}
      />
    </header>
  );
}
