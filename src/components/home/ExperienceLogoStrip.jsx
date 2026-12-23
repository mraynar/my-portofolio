import { useState } from "react";
import { Container } from "../ui/LayoutPrimitives";
import { useLanguage } from "../../context/LanguageContext";

function LogoItem({ exp }) {
  const [imgFailed, setImgFailed] = useState(false);
  const displayName = exp.stripLabel || exp.org;
  const showLogo = Boolean(exp.logoUrl && String(exp.logoUrl).trim()) && !imgFailed;

  if (showLogo) {
    return (
      <div className="flex h-10 items-center" title={displayName}>
        <img
          src={exp.logoUrl}
          alt={displayName}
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
      {displayName}
    </span>
  );
}

export function ExperienceLogoStrip({ experience = [], info = {} }) {
  const { language, t } = useLanguage();
  const isEn = language === "en";
  const rawLimit = Number(info.experienceStripLimit);
  const limit =
    Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 10) : 3;
  const seen = new Set();
  const uniqueOrgs = [];

  for (const item of experience) {
    if (item?.status === "draft" || item?.featuredStrip === false) continue;
    const label = String(item?.stripLabel || item?.org || "").trim();
    const key = label.toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    uniqueOrgs.push(item);
    if (uniqueOrgs.length >= limit) break;
  }

  if (uniqueOrgs.length === 0) return null;

  const stripLabel = isEn
    ? info.experienceStripTitle || t("logos_label", "Experience")
    : info.experienceStripTitleId || t("logos_label", "Pengalaman");

  return (
    <div className="pb-6 sm:pb-10 lg:pb-12">
      <Container>
        <div
          className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:pt-6"
          style={{ borderColor: "var(--line)" }}
        >
          <span className="shrink-0 text-xs uppercase tracking-wider sm:text-sm sm:normal-case sm:tracking-normal" style={{ color: "var(--muted)" }}>
            {stripLabel}
          </span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 sm:justify-end sm:gap-x-8 sm:gap-y-3">
            {uniqueOrgs.map((exp) => (
              <LogoItem key={exp.id || exp.org} exp={exp} />
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
