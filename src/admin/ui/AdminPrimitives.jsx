import { Icon } from "../../components";

export function AdminPageHeader({ title, subtitle, action }) {
  return (
    <div
      className="mb-8 flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-end"
      style={{ borderColor: "var(--line)" }}
    >
      <div>
        <h1
          className="editorial-h2"
          style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)" }}
        >
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1.5 text-sm" style={{ color: "var(--muted)" }}>
            {subtitle}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function AdminStatusBanner({
  variant = "info",
  title,
  message,
  action,
}) {
  const isError = variant === "error";
  const iconName = isError
    ? "alert"
    : variant === "loading"
      ? "loader"
      : variant === "success"
        ? "check"
        : "info";

  return (
    <div
      role={isError ? "alert" : "status"}
      className="flex flex-col justify-between gap-3 rounded-md border p-4 sm:flex-row sm:items-center"
      style={{
        backgroundColor: isError ? "var(--danger-bg)" : "var(--surface-alt)",
        borderColor: isError ? "var(--danger)" : "var(--line)",
        color: isError ? "var(--danger)" : "var(--ink)",
      }}
    >
      <div className="flex items-start gap-3">
        <Icon
          name={iconName}
          size={18}
          className={`mt-0.5 shrink-0 ${variant === "loading" ? "animate-spin" : ""}`}
        />
        <div className="text-sm">
          {title ? <div className="font-medium">{title}</div> : null}
          {message ? (
            <div style={{ color: isError ? "var(--danger)" : "var(--muted)" }}>
              {message}
            </div>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function AdminEmptyState({ title, description, action }) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-md border px-6 py-14 text-center"
      style={{ borderColor: "var(--line)", backgroundColor: "var(--canvas)" }}
    >
      <Icon name="layers" size={22} className="mb-3" />
      <h2 className="text-base font-medium" style={{ color: "var(--ink)" }}>
        {title}
      </h2>
      {description ? (
        <p className="mt-1 max-w-md text-sm" style={{ color: "var(--muted)" }}>
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function AdminConfirmBar({
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
  busy = false,
}) {
  return (
    <div
      role="alert"
      className="mb-4 flex flex-col justify-between gap-3 rounded-md border p-4 sm:flex-row sm:items-center"
      style={{
        backgroundColor: "var(--danger-bg)",
        borderColor: "var(--danger)",
        color: "var(--danger)",
      }}
    >
      <div className="flex items-center gap-2.5 text-sm font-medium">
        <Icon name="alert" size={16} className="shrink-0" />
        <span>{message}</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="editorial-btn-secondary text-sm"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-md border px-4 text-sm font-medium transition-opacity duration-150 hover:opacity-85"
          style={{
            backgroundColor: "var(--danger)",
            borderColor: "var(--danger)",
            color: "#ffffff",
          }}
        >
          {busy ? "Deleting..." : confirmLabel}
        </button>
      </div>
    </div>
  );
}

export function AdminBulkBar({
  totalCount = 0,
  selectedCount = 0,
  allSelected = false,
  onToggleAll,
  onRequestDelete,
  onClear,
}) {
  if (totalCount === 0) return null;

  return (
    <div
      className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md border px-4 py-2.5"
      style={{
        backgroundColor: "var(--surface-alt)",
        borderColor: "var(--line)",
      }}
    >
      <button
        type="button"
        onClick={onToggleAll}
        className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-medium"
        style={{ color: "var(--ink)" }}
      >
        <span
          className="flex h-5 w-5 items-center justify-center rounded border"
          style={{
            borderColor: allSelected ? "var(--ink)" : "var(--muted)",
            backgroundColor: allSelected ? "var(--ink)" : "transparent",
            color: "var(--canvas)",
          }}
        >
          {allSelected ? <Icon name="check" size={12} /> : null}
        </span>
        <span>
          {allSelected
            ? `Unselect all (${totalCount})`
            : `Select all (${totalCount})`}
        </span>
      </button>

      {selectedCount > 0 ? (
        <div className="flex items-center gap-2">
          <span
            className="font-mono text-xs"
            style={{ color: "var(--muted)" }}
          >
            {selectedCount} selected
          </span>
          <button
            type="button"
            onClick={onClear}
            className="editorial-btn-secondary text-xs"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={onRequestDelete}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border px-3 text-xs font-medium"
            style={{
              borderColor: "var(--danger)",
              color: "var(--danger)",
              backgroundColor: "var(--danger-bg)",
            }}
          >
            <Icon name="trash" size={14} />
            <span>Delete selected ({selectedCount})</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function AdminField({ label, hint, htmlFor, children }) {
  return (
    <div>
      {label ? (
        <label
          htmlFor={htmlFor}
          className="mb-1.5 block text-xs font-medium uppercase tracking-wider"
          style={{ color: "var(--muted)" }}
        >
          {label}
        </label>
      ) : null}
      {children}
      {hint ? (
        <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function AdminStickyActions({ onCancel, isSaving, saveLabel = "Save changes" }) {
  return (
    <div
      className="sticky bottom-0 z-20 mt-8 flex flex-wrap items-center justify-end gap-3 border-t py-4"
      style={{
        backgroundColor: "var(--canvas)",
        borderColor: "var(--line)",
      }}
    >
      {onCancel ? (
        <button
          type="button"
          onClick={onCancel}
          className="editorial-btn-secondary"
        >
          Cancel
        </button>
      ) : null}
      <button
        type="submit"
        disabled={isSaving}
        className="editorial-btn-primary"
      >
        <Icon name={isSaving ? "loader" : "check"} size={16} className={isSaving ? "animate-spin" : ""} />
        <span>{isSaving ? "Saving..." : saveLabel}</span>
      </button>
    </div>
  );
}

export function AdminVisibilityButton({ isHidden, onClick, disabled = false }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={isHidden}
      title={isHidden ? "Show on public site" : "Hide from public site"}
      className="editorial-btn-secondary gap-1.5 text-xs"
      style={{
        backgroundColor: isHidden ? "var(--surface-alt)" : "transparent",
        color: isHidden ? "var(--ink)" : "var(--muted)",
      }}
    >
      <Icon name={isHidden ? "eye" : "eye-off"} size={14} />
      <span>{isHidden ? "Show" : "Hide"}</span>
    </button>
  );
}
