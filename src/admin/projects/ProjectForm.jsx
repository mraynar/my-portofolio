import { useState, useEffect } from "react";
import {
  AdminPageHeader,
  AdminField,
  AdminStickyActions,
  AdminStatusBanner,
} from "../ui/AdminPrimitives";
import { ProjectMediaFields } from "./ProjectMediaFields";
import ImageCropModal from "../ImageCropModal";
import { getImageExtension } from "../cropUtils";
import { uploadStorageFile } from "../../lib/supabase";

export function ProjectForm({ initialProject, onSave, onCancel }) {
  const [form, setForm] = useState(initialProject);
  const [badgesText, setBadgesText] = useState(
    Array.isArray(initialProject.badges) ? initialProject.badges.join(", ") : ""
  );
  const [archText, setArchText] = useState(() => {
    const a = initialProject.caseStudy?.architecture;
    return Array.isArray(a) ? a.join("\n") : a || "";
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [cropFile, setCropFile] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === "Escape" && !cropFile) onCancel?.();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [cropFile, onCancel]);

  const updateField = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const updateCs = (k, v) =>
    setForm((f) => ({ ...f, caseStudy: { ...(f.caseStudy || {}), [k]: v } }));

  const handleCropConfirm = async (file) => {
    setCropFile(null);
    setUploading(true);
    setErrorMsg("");
    try {
      const slug = (form.id || form.title || "project")
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-");
      const ext = getImageExtension(file);
      const url = await uploadStorageFile("media", `projects/${slug}-${Date.now()}.${ext}`, file);
      updateField("image", url);
    } catch (err) {
      setErrorMsg(err?.message || "Failed to upload project thumbnail.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    try {
      const parsedBadges = badgesText.split(",").map((s) => s.trim()).filter(Boolean);
      const parsedArch = archText.split("\n").map((s) => s.trim()).filter(Boolean);
      await onSave({
        ...form,
        badges: parsedBadges,
        caseStudy: {
          ...(form.caseStudy || {}),
          background: form.problem || "",
          solution: form.solution || "",
          result: form.impact || "",
          impact: form.impact || "",
          architecture: parsedArch,
        },
      });
    } catch (err) {
      setErrorMsg(err?.message || "Failed to save project.");
      setSaving(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title={initialProject.title ? `Edit: ${initialProject.title}` : "New project"}
        subtitle="Configure project visibility, ownership classification, and case study details."
      />

      {errorMsg ? (
        <div className="mb-6">
          <AdminStatusBanner variant="error" title="Error" message={errorMsg} />
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <AdminField label="Project Slug ID" htmlFor="pr-id">
            <input
              id="pr-id"
              type="text"
              required
              value={form.id || ""}
              onChange={(e) => updateField("id", e.target.value.toLowerCase().replace(/\s+/g, "-"))}
              className="editorial-input font-mono text-sm"
            />
          </AdminField>

          <AdminField label="Project Type" htmlFor="pr-type">
            <select
              id="pr-type"
              value={form.projectType || "Personal"}
              onChange={(e) => updateField("projectType", e.target.value)}
              className="editorial-input"
            >
              <option value="Personal">Personal</option>
              <option value="Client">Client</option>
              <option value="Internship">Internship</option>
              <option value="Organization">Organization</option>
            </select>
          </AdminField>

          <AdminField label="Status" htmlFor="pr-status">
            <select
              id="pr-status"
              value={form.status || "draft"}
              onChange={(e) => updateField("status", e.target.value)}
              className="editorial-input"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </AdminField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <AdminField label="Title" htmlFor="pr-title">
              <input
                id="pr-title"
                type="text"
                required
                value={form.title || ""}
                onChange={(e) => updateField("title", e.target.value)}
                className="editorial-input"
              />
            </AdminField>
          </div>
          <AdminField label="Category Label" htmlFor="pr-label">
            <input
              id="pr-label"
              type="text"
              value={form.label || "Web App"}
              onChange={(e) => updateField("label", e.target.value)}
              className="editorial-input"
            />
          </AdminField>
          <AdminField label="Year / Period" htmlFor="pr-year">
            <input
              id="pr-year"
              type="text"
              value={form.year || ""}
              onChange={(e) => updateField("year", e.target.value)}
              placeholder="2026"
              className="editorial-input"
            />
          </AdminField>
        </div>

        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm font-medium">
          <input
            type="checkbox"
            checked={Boolean(form.featured)}
            onChange={(e) => updateField("featured", e.target.checked)}
            className="h-5 w-5 accent-[var(--ink)]"
          />
          <span>Feature in Home Selected work (top 4 published)</span>
        </label>

        <ProjectMediaFields
          title={form.title}
          image={form.image}
          demoUrl={form.demoUrl}
          uploading={uploading}
          onImageChange={(val) => updateField("image", val)}
          onDemoUrlChange={(val) => updateField("demoUrl", val)}
          onSelectFile={setCropFile}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField label="My role">
            <input
              type="text"
              value={form.caseStudy?.role || ""}
              onChange={(e) => updateCs("role", e.target.value)}
              placeholder="Full-Stack Developer"
              className="editorial-input"
            />
          </AdminField>
          <AdminField label="Client / Context">
            <input
              type="text"
              value={form.caseStudy?.client || ""}
              onChange={(e) => updateCs("client", e.target.value)}
              placeholder="Personal project or anonymized client"
              className="editorial-input"
            />
          </AdminField>
        </div>

        <AdminField label="Problem">
          <textarea
            rows={3}
            required
            value={form.problem || ""}
            onChange={(e) => {
              updateField("problem", e.target.value);
              updateCs("background", e.target.value);
            }}
            className="editorial-input resize-y"
          />
        </AdminField>

        <AdminField label="Solution">
          <textarea
            rows={3}
            required
            value={form.solution || ""}
            onChange={(e) => {
              updateField("solution", e.target.value);
              updateCs("solution", e.target.value);
            }}
            className="editorial-input resize-y"
          />
        </AdminField>

        <AdminField label="Result">
          <textarea
            rows={3}
            required
            value={form.impact || ""}
            onChange={(e) => {
              updateField("impact", e.target.value);
              updateCs("result", e.target.value);
              updateCs("impact", e.target.value);
            }}
            className="editorial-input resize-y"
          />
        </AdminField>

        <AdminField label="Tech Stack (comma separated)">
          <input
            type="text"
            value={badgesText}
            onChange={(e) => setBadgesText(e.target.value)}
            placeholder="React, TypeScript, Tailwind CSS"
            className="editorial-input"
          />
        </AdminField>

        <AdminField label="Architecture Notes (one bullet per line)">
          <textarea
            rows={3}
            value={archText}
            onChange={(e) => setArchText(e.target.value)}
            className="editorial-input resize-y"
          />
        </AdminField>

        <AdminStickyActions
          onCancel={onCancel}
          isSaving={saving}
          saveLabel="Save project"
        />
      </form>

      {cropFile ? (
        <ImageCropModal
          file={cropFile}
          aspectRatio={16 / 10}
          title="Crop project screenshot"
          onConfirm={handleCropConfirm}
          onCancel={() => setCropFile(null)}
        />
      ) : null}
    </div>
  );
}
