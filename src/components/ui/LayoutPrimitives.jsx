import { useState } from "react";
import { Icon } from "../icons/Icon";

export function Container({ children, className = "", style = {} }) {
  return (
    <div
      className={`mx-auto w-full px-5 sm:px-8 ${className}`}
      style={{ maxWidth: "var(--container-max)", ...style }}
    >
      {children}
    </div>
  );
}

export function Section({
  children,
  id,
  className = "",
  style = {},
  bordered = false,
}) {
  return (
    <section
      id={id}
      className={`editorial-section ${bordered ? "border-t" : ""} ${className}`}
      style={{
        borderColor: bordered ? "var(--line)" : undefined,
        ...style,
      }}
    >
      {children}
    </section>
  );
}

export function Stack({ children, gap = 16, className = "", style = {} }) {
  return (
    <div
      className={`flex flex-col ${className}`}
      style={{ gap: `${gap}px`, ...style }}
    >
      {children}
    </div>
  );
}

export function Cluster({ children, gap = 8, className = "", style = {} }) {
  return (
    <div
      className={`flex flex-wrap items-center ${className}`}
      style={{ gap: `${gap}px`, ...style }}
    >
      {children}
    </div>
  );
}

export function Chip({ children, variant = "neutral", className = "" }) {
  const isDanger = variant === "red" || variant === "danger";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium ${className}`}
      style={{
        backgroundColor: isDanger ? "var(--danger-bg)" : "var(--surface-alt)",
        borderColor: isDanger ? "var(--danger)" : "var(--line)",
        color: isDanger ? "var(--danger)" : "var(--ink)",
      }}
    >
      {children}
    </span>
  );
}

export function Card({ children, className = "", style = {} }) {
  return (
    <div
      className={`rounded-md border p-5 sm:p-6 ${className}`}
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--line)",
        color: "var(--ink)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// Render remote photo cleanly or fall back to neutral architectural placeholder
export function MediaFrame({
  src,
  alt = "",
  ratioClass = "aspect-[16/10]",
  fallbackLabel = "",
  bare = false,
  className = "",
  imgClassName = "",
}) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src && String(src).trim()) && !failed;

  return (
    <div
      className={`relative w-full overflow-hidden ${bare ? "" : "rounded-md border"} ${ratioClass} ${className}`}
      style={{
        backgroundColor: "var(--surface-alt)",
        borderColor: bare ? undefined : "var(--line)",
      }}
    >
      {showImage ? (
        <img
          key={src}
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-opacity duration-200 ${imgClassName}`}
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center"
          style={{ color: "var(--muted)" }}
        >
          <Icon name="layers" size={20} />
          {fallbackLabel ? (
            <span className="max-w-[26ch] text-xs font-medium">
              {fallbackLabel}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}
