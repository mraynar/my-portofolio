import { Icon } from "../components";

export function CropControlsBar({
  zoom,
  onZoomChange,
  onRotate,
  onReset,
  onCancel,
  onApply,
  isProcessing,
}) {
  return (
    <>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onZoomChange(Math.max(Number((zoom - 0.15).toFixed(2)), 1))}
            disabled={zoom <= 1}
            aria-label="Zoom out"
            className="editorial-btn-secondary min-w-[44px] px-3 disabled:opacity-40"
          >
            <Icon name="minus" size={14} />
          </button>
          <span className="w-12 text-center font-mono text-xs">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => onZoomChange(Math.min(Number((zoom + 0.15).toFixed(2)), 3))}
            disabled={zoom >= 3}
            aria-label="Zoom in"
            className="editorial-btn-secondary min-w-[44px] px-3 disabled:opacity-40"
          >
            <Icon name="plus" size={14} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={onRotate} className="editorial-btn-secondary text-xs">
            <Icon name="rotate" size={14} />
            <span>Rotate 90</span>
          </button>
          <button type="button" onClick={onReset} className="editorial-btn-secondary text-xs">
            Reset
          </button>
        </div>
      </div>

      <div
        className="mt-5 flex justify-end gap-3 border-t pt-4"
        style={{ borderColor: "var(--line)" }}
      >
        <button type="button" onClick={onCancel} className="editorial-btn-secondary">
          Cancel
        </button>
        <button
          type="button"
          onClick={onApply}
          disabled={isProcessing}
          className="editorial-btn-primary"
        >
          <Icon name={isProcessing ? "loader" : "check"} size={16} />
          <span>{isProcessing ? "Saving..." : "Use photo"}</span>
        </button>
      </div>
    </>
  );
}
