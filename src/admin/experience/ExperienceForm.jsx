import { useState, useEffect } from "react";
import { Icon, MediaFrame } from "../../components";
import {
  AdminPageHeader,
  AdminField,
  AdminStickyActions,
  AdminStatusBanner,
} from "../ui/AdminPrimitives";
import ImageCropModal from "../ImageCropModal";
import { uploadStorageFile } from "../../lib/supabase";

export function ExperienceForm({ initialItem, onSave, onCancel }) {
  const [form, setForm] = useState(initialItem);
  const [bulletsText, setBulletsText] = useState(
    Array.isArray(initialItem.bullets) ? initialItem.bullets.join("\n") : ""
  );
  const [cropTarget, setCropTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === "Escape" && !cropTarget) onCancel?.();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [cropTarget, onCancel]);

  const updateField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleCropConfirm = async (file) => {
    const targetField = cropTarget.field;
    setCropTarget(null);
    setUploading(true);
    setErrorMsg("");
    try {
      const url = await uploadStorageFile(
        "media",
        `experience/${targetField}-${Date.now()}.jpg`,
        file
      );
      updateField(targetField, url);
    } catch (err) {
      setErrorMsg(err?.message || "Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    try {
      const bullets = bulletsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      await onSave({ ...form, bullets });
    } catch (err) {
      setErrorMsg(err?.message || "Failed to save experience.");
      setSaving(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title={initialItem.role ? `Edit: ${initialItem.role}` : "New experience"}
        subtitle="Manage role title, organization logo, timeframe, and key bullets."
      />

      {errorMsg ? (
        <div className="mb-6">
          <AdminStatusBanner variant="error" title="Error" message={errorMsg} />
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField label="Role / Position">
            <input
              type="text"
              required
              value={form.role || ""}
              onChange={(e) => updateField("role", e.target.value)}
              className="editorial-input"
            />
          </AdminField>
          <AdminField label="Organization / Company">
            <input
              type="text"
              required
              value={form.org || ""}
              onChange={(e) => updateField("org", e.target.value)}
              className="editorial-input"
            />
          </AdminField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <AdminField label="Category Type">
            <select
              value={form.type || "Internship"}
              onChange={(e) => {
                updateField("type", e.target.value);
                updateField("category", e.target.value);
              }}
              className="editorial-input"
            >
              <option value="Internship">Internship</option>
              <option value="Program">Program / Cohort</option>
              <option value="Organization">Organization</option>
            </select>
          </AdminField>
          <AdminField label="Period">
            <input
              type="text"
              required
              value={form.period || ""}
              onChange={(e) => updateField("period", e.target.value)}
              placeholder="March 2026 - Present"
              className="editorial-input"
            />
          </AdminField>
          <AdminField label="Organization Website">
            <input
              type="url"
              value={form.org_url || ""}
              onChange={(e) => updateField("org_url", e.target.value)}
              placeholder="https://..."
              className="editorial-input"
            />
          </AdminField>
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={Boolean(form.active)}
              onChange={(e) => updateField("active", e.target.checked)}
              className="h-5 w-5 accent-[var(--ink)]"
            />
            <span>Current active position</span>
          </label>
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={form.featuredStrip !== false}
              onChange={(e) => updateField("featuredStrip", e.target.checked)}
              className="h-5 w-5 accent-[var(--ink)]"
            />
            <span>Highlight in Home logo strip</span>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField
            label="Short Strip Display Label (optional)"
            hint="Shown in the Home strip instead of full organization name."
          >
            <input
              type="text"
              value={form.stripLabel || ""}
              onChange={(e) => updateField("stripLabel", e.target.value)}
              placeholder="e.g. ParagonCorp"
              className="editorial-input"
            />
          </AdminField>
          <AdminField label="Concise Summary (1 sentence)">
            <input
              type="text"
              value={form.summary || ""}
              onChange={(e) => updateField("summary", e.target.value)}
              className="editorial-input"
            />
          </AdminField>
        </div>

        <AdminField label="Key Contributions (one bullet per line)">
          <textarea
            rows={4}
            value={bulletsText}
            onChange={(e) => setBulletsText(e.target.value)}
            className="editorial-input resize-y"
          />
        </AdminField>

        <div className="grid grid-cols-1 gap-6 border-t pt-5 sm:grid-cols-2" style={{ borderColor: "var(--line)" }}>
          <div className="space-y-3">
            <AdminField label="Company Logo URL (monochrome strip)">
              <input
                type="text"
                value={form.logoUrl || ""}
                onChange={(e) => updateField("logoUrl", e.target.value)}
                placeholder="https://..."
                className="editorial-input"
              />
            </AdminField>
            <label className="editorial-btn-secondary w-fit cursor-pointer text-xs">
              <Icon name="upload" size={14} />
              <span>{uploading ? "Uploading..." : "Crop & upload logo"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setCropTarget({ file: f, field: "logoUrl", ratio: 1 });
                  e.target.value = "";
                }}
                className="hidden"
              />
            </label>
          </div>

          <div className="space-y-3">
            <AdminField label="Activity Photo URL (shown only when expanded)">
              <input
                type="text"
                value={form.photo || ""}
                onChange={(e) => updateField("photo", e.target.value)}
                placeholder="https://..."
                className="editorial-input"
              />
            </AdminField>
            {form.photo ? (
              <MediaFrame src={form.photo} alt={form.role || ""} ratioClass="aspect-[16/9]" />
            ) : null}
            <label className="editorial-btn-secondary w-fit cursor-pointer text-xs">
              <Icon name="upload" size={14} />
              <span>{uploading ? "Uploading..." : "Crop & upload photo"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setCropTarget({ file: f, field: "photo", ratio: 16 / 9 });
                  e.target.value = "";
                }}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <AdminStickyActions
          onCancel={onCancel}
          isSaving={saving}
          saveLabel="Save experience"
        />
      </form>

      {cropTarget ? (
        <ImageCropModal
          file={cropTarget.file}
          aspectRatio={cropTarget.ratio}
          title="Crop image"
          onConfirm={handleCropConfirm}
          onCancel={() => setCropTarget(null)}
        />
      ) : null}
    </div>
  );
}
