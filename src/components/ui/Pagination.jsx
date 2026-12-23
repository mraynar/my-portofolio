import { Icon } from "../icons/Icon";
import { useLanguage } from "../../context/LanguageContext";

export function Pagination({
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  itemsPerPage = 6,
  onPageChange,
  itemLabel = "items",
}) {
  const { language } = useLanguage();
  const isEn = language === "en";
  if (totalPages <= 1 && totalItems <= itemsPerPage) return null;

  const startIdx = (currentPage - 1) * itemsPerPage + 1;
  const endIdx = Math.min(currentPage * itemsPerPage, totalItems);
  const pages = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <div
      className="mt-8 flex flex-col items-center justify-between gap-4 border-t pt-6 sm:flex-row"
      style={{ borderColor: "var(--line)" }}
    >
      <div className="text-sm" style={{ color: "var(--muted)" }}>
        {isEn ? "Showing" : "Menampilkan"}{" "}
        <span style={{ color: "var(--ink)", fontWeight: 500 }}>
          {startIdx}-{endIdx}
        </span>{" "}
        {isEn ? "of" : "dari"}{" "}
        <span style={{ color: "var(--ink)", fontWeight: 500 }}>
          {totalItems}
        </span>{" "}
        {itemLabel}
      </div>

      {totalPages > 1 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            aria-label={isEn ? "Previous page" : "Halaman sebelumnya"}
            className="editorial-btn-secondary min-w-[44px] px-3 text-sm disabled:opacity-40"
          >
            <Icon name="chevron-left" size={16} />
          </button>

          {pages.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={p === currentPage ? "page" : undefined}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border text-sm font-medium transition-colors duration-150"
              style={{
                backgroundColor: p === currentPage ? "var(--ink)" : "transparent",
                color: p === currentPage ? "var(--canvas)" : "var(--ink)",
                borderColor: p === currentPage ? "var(--ink)" : "var(--line)",
              }}
            >
              {p}
            </button>
          ))}

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            aria-label={isEn ? "Next page" : "Halaman berikutnya"}
            className="editorial-btn-secondary min-w-[44px] px-3 text-sm disabled:opacity-40"
          >
            <Icon name="chevron-right" size={16} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
