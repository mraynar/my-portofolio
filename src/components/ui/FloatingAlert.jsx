import { useEffect } from "react";
import { Icon } from "../icons/Icon";

export function FloatingAlert({ feedback, onClose, duration = 4000 }) {
  useEffect(() => {
    if (!feedback?.text) return undefined;
    const timer = setTimeout(() => {
      onClose?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [feedback, duration, onClose]);

  if (!feedback?.text) return null;

  const isError = feedback.type === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      className="fixed bottom-5 right-5 z-[110] flex w-[calc(100vw-40px)] max-w-md items-center gap-3 rounded-md border p-4"
      style={{
        backgroundColor: isError ? "var(--danger-bg)" : "var(--canvas)",
        borderColor: isError ? "var(--danger)" : "var(--ink)",
        color: isError ? "var(--danger)" : "var(--ink)",
      }}
    >
      <Icon name={isError ? "alert" : "check"} size={18} className="shrink-0" />
      <span className="flex-1 text-sm font-medium">{feedback.text}</span>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded border transition-opacity duration-150 hover:opacity-75"
          style={{ borderColor: "var(--line)" }}
        >
          <Icon name="x" size={16} />
        </button>
      ) : null}
    </div>
  );
}
