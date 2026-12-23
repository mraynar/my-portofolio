import { useState } from "react";
import { AdminField } from "../ui/AdminPrimitives";
import { saveSiteSettings } from "../../lib/supabase";

export function HighlightStripPanel({
  settings,
  experience = [],
  onSaved,
  onNotify,
}) {
  const [limit, setLimit] = useState(Number(settings?.experienceStripLimit) || 3);
  const [titleEn, setTitleEn] = useState(settings?.experienceStripTitle || "");
  const [titleId, setTitleId] = useState(settings?.experienceStripTitleId || "");
  const [saving, setSaving] = useState(false);

  const highlighted = experience.filter((e) => e.featuredStrip !== false);
  const visibleNow = highlighted.slice(0, Math.max(1, Math.min(10, Number(limit) || 3)));

  const handleSave = async (e) => {
    e.preventDefault();
    const cleanLimit = Math.max(1, Math.min(10, Number(limit) || 3));
    setSaving(true);
    try {
      await saveSiteSettings(settings?.rawId, {
        experienceStripLimit: cleanLimit,
        experienceStripTitle: titleEn,
        experienceStripTitleId: titleId,
      });
      await onSaved?.();
      onNotify?.({
        type: "success",
        text: `Home highlight strip updated (showing top ${cleanLimit}).`,
      });
    } catch (err) {
      onNotify?.({
        type: "error",
        text: err?.message || "Failed to save highlight strip settings.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="mb-6 rounded-md border p-4 sm:p-5"
      style={{ borderColor: "var(--line)", backgroundColor: "var(--surface-alt)" }}
    >
      <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-medium">Home Highlight Strip</h2>
          <p className="text-xs" style={{ color: "var(--muted)" }}>
            Showing {visibleNow.length} of {highlighted.length} highlighted items. Use "In strip" buttons below to pick or reorder items.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="editorial-btn-primary w-fit text-xs"
        >
          {saving ? "Saving..." : "Save strip settings"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <AdminField label="Max items shown" htmlFor="exp-strip-limit">
          <input
            id="exp-strip-limit"
            type="number"
            min={1}
            max={10}
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            className="editorial-input"
          />
        </AdminField>
        <AdminField label="Strip label (EN)" htmlFor="exp-strip-en">
          <input
            id="exp-strip-en"
            type="text"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            placeholder="Experience"
            className="editorial-input"
          />
        </AdminField>
        <AdminField label="Strip label (ID)" htmlFor="exp-strip-id">
          <input
            id="exp-strip-id"
            type="text"
            value={titleId}
            onChange={(e) => setTitleId(e.target.value)}
            placeholder="Pengalaman"
            className="editorial-input"
          />
        </AdminField>
      </div>

      {visibleNow.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2 text-xs" style={{ color: "var(--muted)" }}>
          <span>Active preview:</span>
          {visibleNow.map((item, idx) => (
            <span
              key={item.id || idx}
              className="rounded border px-2 py-0.5 font-medium"
              style={{ borderColor: "var(--line)", color: "var(--ink)" }}
            >
              {idx + 1}. {item.stripLabel || item.org}
            </span>
          ))}
        </div>
      ) : null}
    </form>
  );
}
