import { Icon } from "../../components";
import { AdminVisibilityButton } from "../ui/AdminPrimitives";

export function ProjectRow({
  proj,
  globalIdx,
  total,
  checked,
  onToggleSelect,
  onToggleVisibility,
  onMove,
  onEdit,
  onDelete,
  onDragStart,
  onDragDrop,
}) {
  const isHidden = proj.status === "draft";

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDragDrop}
      className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
    >
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onToggleSelect}
          aria-label={`Select ${proj.title}`}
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
            <span className="font-mono text-xs" style={{ color: "var(--muted)" }}>
              #{globalIdx + 1}
            </span>
            <span className="truncate font-medium">{proj.title}</span>
            {proj.featured ? (
              <span
                className="rounded border px-2 py-0.5 text-xs"
                style={{ borderColor: "var(--line)" }}
              >
                Featured
              </span>
            ) : null}
            {isHidden ? (
              <span
                className="rounded border px-2 py-0.5 font-mono text-xs"
                style={{ borderColor: "var(--line)", color: "var(--danger)" }}
              >
                Hidden
              </span>
            ) : null}
          </div>
          <div className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
            {[proj.projectType || "Personal", proj.year, proj.status || "published"]
              .filter(Boolean)
              .join(" · ")}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
        <AdminVisibilityButton isHidden={isHidden} onClick={onToggleVisibility} />
        <button
          type="button"
          disabled={globalIdx === 0}
          onClick={() => onMove(globalIdx, globalIdx - 1)}
          aria-label={`Move ${proj.title} up`}
          className="editorial-btn-secondary min-w-[44px] px-2.5 text-xs disabled:opacity-30"
        >
          <Icon name="arrow-up" size={14} />
        </button>
        <button
          type="button"
          disabled={globalIdx === total - 1}
          onClick={() => onMove(globalIdx, globalIdx + 1)}
          aria-label={`Move ${proj.title} down`}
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
