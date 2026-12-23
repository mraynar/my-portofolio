import { useEffect } from "react";
import { Icon } from "../icons/Icon";
import { useLanguage } from "../../context/LanguageContext";

export function ImageLightboxModal({ src, alt, caption, onClose }) {
  const { language } = useLanguage();
  const isEn = language === "en";

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!src) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt || caption || (isEn ? "Photo preview" : "Pratinjau foto")}
      onClick={onClose}
      className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-black/90 p-4 sm:p-8"
    >
      <div className="mb-4 flex w-full max-w-4xl justify-end">
        <button
          type="button"
          onClick={onClose}
          aria-label={isEn ? "Close preview" : "Tutup pratinjau"}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-white/25 bg-black/70 px-4 text-sm font-medium text-white transition-colors duration-150 hover:border-white"
        >
          <Icon name="x" size={18} />
          <span className="ml-2">{isEn ? "Close" : "Tutup"}</span>
        </button>
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl overflow-hidden rounded-md border border-white/15 bg-black"
      >
        <img
          src={src}
          alt={alt || caption || ""}
          className="max-h-[75vh] w-full object-contain"
        />
        {caption ? (
          <div className="border-t border-white/15 px-5 py-3 text-sm text-white/80">
            {caption}
          </div>
        ) : null}
      </div>
    </div>
  );
}
