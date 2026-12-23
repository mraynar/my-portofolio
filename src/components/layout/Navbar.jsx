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
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 text-sm transition-colors duration-150"
                style={{
                  color: active ? "var(--ink)" : "var(--muted)",
                  fontWeight: active ? 500 : 400,
                }}
              >
                {label}
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={isEn ? "Switch to Indonesian" : "Ganti ke Bahasa Inggris"}
            className="inline-flex min-h-[44px] min-w-[52px] items-center justify-center rounded-md border px-2.5 text-xs font-medium tracking-wide transition-colors duration-150 hover:border-[var(--ink)]"
            style={{
              borderColor: "var(--line)",
              color: "var(--ink)",
            }}
          >
            {isEn ? "EN" : "ID"}
          </button>

          <button
            type="button"
            onClick={toggleDark}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border transition-colors duration-150 hover:border-[var(--ink)]"
            style={{
              borderColor: "var(--line)",
              color: "var(--ink)",
            }}
          >
            <Icon name={dark ? "sun" : "moon"} size={17} />
          </button>

          <a
            href="/#connect"
            onClick={(e) => handleAnchor(e, "/#connect")}
            className="editorial-btn-secondary shrink-0 whitespace-nowrap !px-3.5 text-sm lg:!px-4"
          >
            {t("nav_connect", "Connect")}
          </a>

          <a
            href="/#contact"
            onClick={(e) => handleAnchor(e, "/#contact")}
            className="editorial-btn-primary shrink-0 whitespace-nowrap !px-3.5 text-sm lg:!px-5"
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
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border"
            style={{ borderColor: "var(--line)", color: "var(--ink)" }}
          >
            <Icon name={mobileOpen ? "x" : "menu"} size={18} />
          </button>
        </div>
      </Container>

      {mobileOpen ? (
        <div
          className="border-t px-5 py-5 md:hidden"
          style={{
            backgroundColor: "var(--canvas)",
            borderColor: "var(--line)",
          }}
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleAnchor(e, link.href)}
                className="flex min-h-[44px] items-center text-base font-medium"
                style={{ color: "var(--ink)" }}
              >
                {isEn ? link.label : link.labelId}
              </a>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <a
                href="/#connect"
                onClick={(e) => handleAnchor(e, "/#connect")}
                className="editorial-btn-secondary w-full"
              >
                {t("nav_connect", "Connect")}
              </a>
              <a
                href="/#contact"
                onClick={(e) => handleAnchor(e, "/#contact")}
                className="editorial-btn-primary w-full"
              >
                {t("nav_start_project", "Start a project")}
              </a>
            </div>
          </div>
        </div>
      ) : null}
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
