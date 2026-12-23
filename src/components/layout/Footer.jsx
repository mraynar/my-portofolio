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

  return (
    <footer
      className="border-t py-12 sm:py-16"
      style={{
        backgroundColor: "var(--canvas)",
        borderColor: "var(--line)",
        color: "var(--ink)",
      }}
    >
      <Container>
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <div className="text-base font-medium">
              {info.name || "Muhammad Raynar Hammam"}
            </div>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              {info.role || "Web & Mobile Developer"} ·{" "}
              {info.location || "Surabaya, Indonesia"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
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
            {info.github ? (
              <a
                href={info.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 hover:underline"
                style={{ color: "var(--muted)" }}
              >
                <span>GitHub</span>
                <Icon name="arrow-up-right" size={14} />
              </a>
            ) : null}
            {info.linkedin ? (
              <a
                href={info.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 hover:underline"
                style={{ color: "var(--muted)" }}
              >
                <span>LinkedIn</span>
                <Icon name="arrow-up-right" size={14} />
              </a>
            ) : null}
          </div>
        </div>

        <div
          className="mt-8 flex flex-col justify-between gap-2 border-t pt-6 text-xs sm:flex-row sm:items-center"
          style={{ borderColor: "var(--line)", color: "var(--muted)" }}
        >
          <span>
            {year} {info.name || "Muhammad Raynar Hammam"}. {t("footer_rights", "All rights reserved.")}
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
