import { Icon } from "../../components";
import { AdminVisibilityButton } from "../ui/AdminPrimitives";

export function ExperienceRow({
  exp,
  index,
  total,
  checked,
  onToggleSelect,
  onToggleStrip,
  onToggleVisibility,
  onMove,
  onEdit,
  onDelete,
}) {
  const isHidden = exp.status === "draft";

  return (
    <div className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onToggleSelect}
          aria-label={`Select ${exp.role}`}
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center"
        >
          <span
            className="flex h-5 w-5 items-center justify-center rounded border"
            style={{
              borderColor: checked ? "var(--ink)" : "var(--muted)",
              backgroundColor: checked ? "var(--ink)" : "transparent",
              color: "var(--canvas)",
            }}
          >
            {checked ? <Icon name="check" size={12} /> : null}
          </span>
        </button>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate font-medium">{exp.role}</span>
            {isHidden ? (
              <span
                className="rounded border px-2 py-0.5 font-mono text-xs"
                style={{ borderColor: "var(--line)", color: "var(--danger)" }}
              >
                Hidden
              </span>
            ) : null}
          </div>
          <div className="mt-0.5 text-xs" style={{ color: "var(--muted)" }}>
            {[exp.stripLabel || exp.org, exp.period, exp.type]
              .filter(Boolean)
              .join(" · ")}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
        <AdminVisibilityButton isHidden={isHidden} onClick={onToggleVisibility} />
        <button
          type="button"
          onClick={onToggleStrip}
          aria-pressed={exp.featuredStrip !== false}
          className="editorial-btn-secondary text-xs"
          style={{
            backgroundColor:
              exp.featuredStrip !== false ? "var(--surface-alt)" : "transparent",
          }}
        >
          {exp.featuredStrip !== false ? "In strip" : "Strip off"}
        </button>
        <button
          type="button"
          disabled={index <= 0}
          onClick={() => onMove(index, index - 1)}
          aria-label={`Move ${exp.role} up`}
          className="editorial-btn-secondary min-w-[44px] px-2.5 text-xs disabled:opacity-30"
        >
          <Icon name="arrow-up" size={14} />
        </button>
        <button
          type="button"
          disabled={index >= total - 1}
          onClick={() => onMove(index, index + 1)}
          aria-label={`Move ${exp.role} down`}
          className="editorial-btn-secondary min-w-[44px] px-2.5 text-xs disabled:opacity-30"
        >
          <Icon name="arrow-down" size={14} />
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="editorial-btn-secondary text-xs"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="editorial-btn-secondary text-xs"
          style={{ color: "var(--danger)" }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
