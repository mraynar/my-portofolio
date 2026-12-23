import { useState } from "react";
import { Container } from "../ui/LayoutPrimitives";
import { Icon } from "../icons/Icon";
import { useLanguage } from "../../context/LanguageContext";

export function ConnectSection({ info = {} }) {
  const { language, t } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const isEn = language === "en";
  const emailAddress = info.email || "raynarham23@gmail.com";
  const fullName = info.name || "Muhammad Raynar Hammam";
  const avatarSrc = info.connectAvatar || info.avatar;
  const showAvatar = Boolean(avatarSrc && String(avatarSrc).trim()) && !imgFailed;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard fallback failures
    }
  };

  const socialItems = [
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
    {
      id: "email",
      label: "Email",
      icon: "mail",
      href: `mailto:${emailAddress}`,
    },
  ].filter((item) => Boolean(item.href));

  const initials = fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || "")
    .join("")
    .toUpperCase();

  return (
    <section
      id="connect"
      className="relative overflow-hidden border-t py-24 sm:py-32"
      style={{
        borderColor: "var(--line)",
        backgroundColor: "var(--canvas)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden px-4 text-center"
      >
        <span
          className="font-serif-editorial max-w-[14ch] text-[clamp(4rem,13vw,10.5rem)] leading-[0.95] tracking-tight opacity-[0.045]"
          style={{ color: "var(--ink)" }}
        >
          {fullName}
        </span>
      </div>

      <Container className="relative z-10">
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
          {showAvatar ? (
            <img
              src={avatarSrc}
              alt={fullName}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="mb-6 h-20 w-20 rounded-full border object-cover"
              style={{ borderColor: "var(--line)" }}
            />
          ) : (
            <div
              className="mb-6 flex h-20 w-20 items-center justify-center rounded-full border font-serif-editorial text-2xl"
              style={{
                borderColor: "var(--line)",
                backgroundColor: "var(--surface-alt)",
                color: "var(--ink)",
              }}
            >
              {initials || "MR"}
            </div>
          )}

          <h2 className="editorial-h2">
            {t("connect_title", "Let's connect")}
          </h2>

          <p className="editorial-prose mx-auto mt-3 max-w-md">
            {t(
              "connect_subtitle",
              "Building a product, hiring for your team, or want to talk engineering? Reach out directly."
            )}
          </p>

          <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            <a
              href={`mailto:${emailAddress}`}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full border px-6 text-sm font-medium transition-opacity duration-150 hover:opacity-85 sm:w-auto"
              style={{
                backgroundColor: "var(--ink)",
                color: "var(--canvas)",
                borderColor: "var(--ink)",
              }}
            >
              <Icon name="mail" size={16} />
              <span>{t("connect_email_cta", "Send me an email")}</span>
            </a>

            {info.linkedin ? (
              <a
                href={info.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full border px-6 text-sm font-medium transition-colors duration-150 hover:border-[var(--ink)] hover:bg-[var(--surface-alt)] sm:w-auto"
                style={{
                  backgroundColor: "var(--canvas)",
                  color: "var(--ink)",
                  borderColor: "var(--line)",
                }}
              >
                <Icon name="linkedin" size={16} />
                <span>{t("connect_linkedin_cta", "Connect on LinkedIn")}</span>
              </a>
            ) : null}
          </div>

          <div
            className="mt-7 flex flex-wrap items-center justify-center gap-3"
            aria-label={isEn ? "Social profiles" : "Tautan media sosial"}
          >
            {socialItems.map((item) => {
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
                    backgroundColor: "var(--canvas)",
                    color: "var(--ink)",
                  }}
                >
                  <Icon name={item.icon} size={18} />
                </a>
              );
            })}
            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-medium transition-colors duration-150 hover:border-[var(--ink)] hover:bg-[var(--surface-alt)]"
              style={{
                borderColor: copied ? "var(--ink)" : "var(--line)",
                backgroundColor: copied ? "var(--surface-alt)" : "var(--canvas)",
                color: "var(--ink)",
              }}
            >
              <Icon name={copied ? "check" : "copy"} size={14} />
              <span>{copied ? (isEn ? "Email copied" : "Email disalin") : emailAddress}</span>
            </button>
          </div>
        </div>
      </Container>
    </section>
  );
}
