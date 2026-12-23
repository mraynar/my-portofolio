import { Link } from "react-router-dom";
import { Container } from "../ui/LayoutPrimitives";
import { useLanguage } from "../../context/LanguageContext";
import { translateInfo } from "../../lib/translations";
import { Icon } from "../icons/Icon";

export function Footer({ info: rawInfo = {} }) {
  const { language, t } = useLanguage();
  const isEn = language === "en";
  const info = isEn ? translateInfo(rawInfo, "en") : rawInfo;
  const year = new Date().getFullYear();
  const emailAddress = info.email || "raynarham23@gmail.com";

  const socials = [
    { id: "email", label: "Email", icon: "mail", href: `mailto:${emailAddress}` },
    {
      id: "github",
      label: "GitHub",
      icon: "github",
      href: info.github || "https://github.com/mraynar",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      icon: "linkedin",
      href: info.linkedin || "https://linkedin.com/in/mraynar",
    },
    {
      id: "instagram",
      label: "Instagram",
      icon: "instagram",
      href: info.instagram || "https://instagram.com/mraynarr",
    },
  ].filter((item) => Boolean(item.href));

  return (
    <footer
      className="border-t py-10 sm:py-12"
      style={{
        backgroundColor: "var(--canvas)",
        borderColor: "var(--line)",
        color: "var(--ink)",
      }}
    >
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="font-medium">
              {info.shortName || info.name || "Muhammad Raynar"}
            </span>
            <span
              aria-hidden="true"
              className="hidden h-px w-8 sm:inline-block"
              style={{ backgroundColor: "var(--line)" }}
            />
            <span style={{ color: "var(--muted)" }}>
              {isEn ? "Let's build together" : "Mari membangun bersama"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {socials.map((item) => {
              const external = item.href.startsWith("http");
              return (
                <a
                  key={item.id}
                  href={item.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  aria-label={item.label}
                  title={item.label}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors duration-150 hover:border-[var(--ink)] hover:bg-[var(--surface-alt)]"
                  style={{
                    borderColor: "var(--line)",
                    color: "var(--ink)",
                  }}
                >
                  <Icon name={item.icon} size={18} />
                </a>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm">
            <Link
              to="/projects"
              className="inline-flex min-h-[44px] items-center hover:underline"
              style={{ color: "var(--muted)" }}
            >
              {t("nav_work", "Work")}
            </Link>
            <Link
              to="/experience"
              className="inline-flex min-h-[44px] items-center hover:underline"
              style={{ color: "var(--muted)" }}
            >
              {t("nav_experience", "Experience")}
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, left: 0, behavior: "smooth" })}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 font-medium transition-opacity duration-150 hover:opacity-75"
              style={{ color: "var(--ink)" }}
            >
              <span>{t("footer_back_to_top", "Back to top")}</span>
              <Icon name="arrow-up" size={14} />
            </button>
          </div>
        </div>

        <div
          className="mt-8 flex flex-col justify-between gap-2 border-t pt-6 text-xs sm:flex-row sm:items-center"
          style={{ borderColor: "var(--line)", color: "var(--muted)" }}
        >
          <span>
            {year} {info.name || "Muhammad Raynar Hammam"}.{" "}
            {t("footer_rights", "All rights reserved.")}
          </span>
          <span>
            {isEn
              ? "Available for remote freelance & product builds."
              : "Tersedia untuk proyek freelance remote & pengembangan produk."}
          </span>
        </div>
      </Container>
    </footer>
  );
}
