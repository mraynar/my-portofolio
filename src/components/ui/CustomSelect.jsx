import { useState, useRef, useEffect } from "react";
import { Icon } from "../icons/Icon";

export function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = "Select...",
  className = "",
  label = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const selectedOption = options.find((opt) =>
    typeof opt === "object" ? opt.value === value : opt === value
  );
  const displayLabel = selectedOption
    ? typeof selectedOption === "object"
      ? selectedOption.label
      : selectedOption
    : placeholder;

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {label ? (
        <span
          className="mb-1.5 block text-xs font-medium uppercase tracking-wider"
          style={{ color: "var(--muted)" }}
        >
          {label}
        </span>
      ) : null}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className="editorial-input flex items-center justify-between text-left"
      >
        <span className="truncate">{displayLabel}</span>
        <Icon
          name="chevron-down"
          size={16}
          className={`shrink-0 transition-transform duration-150 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen ? (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-1 max-h-60 overflow-y-auto rounded-md border p-1"
          style={{
            backgroundColor: "var(--canvas)",
            borderColor: "var(--line)",
          }}
        >
          {options.map((opt) => {
            const val = typeof opt === "object" ? opt.value : opt;
            const optLabel = typeof opt === "object" ? opt.label : opt;
            const isSelected = val === value;
            return (
              <button
                key={String(val)}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(val);
                  setIsOpen(false);
                }}
                className="flex min-h-[44px] w-full items-center justify-between rounded px-3 text-left text-sm transition-colors duration-150"
                style={{
                  backgroundColor: isSelected ? "var(--surface-alt)" : "transparent",
                  color: "var(--ink)",
                  fontWeight: isSelected ? 600 : 400,
                }}
              >
                <span className="truncate">{optLabel}</span>
                {isSelected ? <Icon name="check" size={14} /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
