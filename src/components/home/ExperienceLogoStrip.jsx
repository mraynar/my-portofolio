import { useState } from "react";
import { Container } from "../ui/LayoutPrimitives";
import { useLanguage } from "../../context/LanguageContext";

function LogoItem({ exp }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showLogo = Boolean(exp.logoUrl && String(exp.logoUrl).trim()) && !imgFailed;

  if (showLogo) {
    return (
      <div className="flex h-10 items-center" title={exp.org}>
        <img
          src={exp.logoUrl}
          alt={exp.org}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="mono-logo-mark mono-logo-invert h-7 w-auto max-w-[140px] object-contain"
        />
      </div>
    );
  }

  return (
    <span
      className="text-sm font-medium tracking-tight"
      style={{ color: "var(--muted)" }}
    >
      {exp.org}
    </span>
  );
}

export function ExperienceLogoStrip({ experience = [] }) {
  const { t } = useLanguage();
  const seen = new Set();
  const uniqueOrgs = [];

  for (const item of experience) {
    const key = String(item?.org || "").trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    uniqueOrgs.push(item);
    if (uniqueOrgs.length >= 6) break;
  }

  if (uniqueOrgs.length === 0) return null;

  return (
    <div className="pb-12 sm:pb-16">
      <Container>
        <div
          className="flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between"
          style={{ borderColor: "var(--line)" }}
        >
          <span className="shrink-0 text-sm" style={{ color: "var(--muted)" }}>
            {t("logos_label", "Experience")}
          </span>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 sm:justify-end">
            {uniqueOrgs.map((exp) => (
              <LogoItem key={exp.id || exp.org} exp={exp} />
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
