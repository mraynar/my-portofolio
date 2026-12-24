import { useState } from "react";
import { Icon } from "../../components";
import { AdminField, AdminStickyActions } from "../ui/AdminPrimitives";
import { AdminPhotoPreview } from "../ui/AdminPhotoPreview";
import ImageCropModal from "../ImageCropModal";
import { uploadStorageFile } from "../../lib/supabase";
import { getImageExtension } from "../cropUtils";

const PROVIDERS = [
  "Coursera",
  "Dicoding",
  "AWS",
  "IBM",
  "Google",
  "Udemy",
  "Microsoft",
  "DQLab",
  "BNSP",
  "Other",
];

export function CertificationForm({
  initialCert,
  onSave,
  onCancel,
  onNotify,
}) {
  const known = PROVIDERS.includes(initialCert.provider);
  const [form, setForm] = useState({
    ...initialCert,
    provider: known ? initialCert.provider : initialCert.provider ? "Other" : "Coursera",
  });
  const [customProvider, setCustomProvider] = useState(
    known || !initialCert.provider ? "" : initialCert.provider
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [cropFile, setCropFile] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const provider =
        form.provider === "Other"
          ? customProvider.trim() || "Other"
          : form.provider;
      await onSave({ ...form, provider });
    } catch (err) {
      onNotify?.({ type: "error", text: err?.message || "Failed to save." });
      setSaving(false);
    }
  };

  const handleCropConfirm = async (file) => {
    setCropFile(null);
    setUploading(true);
    try {
      const ext = getImageExtension(file);
      const url = await uploadStorageFile(
        "media",
        `certificates/cert-${Date.now()}.${ext}`,
        file
      );
      setForm((prev) => ({ ...prev, image: url }));
    } catch (err) {
      onNotify?.({ type: "error", text: err?.message || "Upload failed." });
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField label="Credential Title">
            <input
              type="text"
              required
              value={form.title || ""}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="editorial-input"
            />
          </AdminField>
          <AdminField label="Issuer Organization">
            <input
              type="text"
              required
              value={form.issuer || ""}
              onChange={(e) => setForm({ ...form, issuer: e.target.value })}
              className="editorial-input"
            />
          </AdminField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <AdminField label="Platform Provider">
            <select
              value={form.provider || "Coursera"}
              onChange={(e) => setForm({ ...form, provider: e.target.value })}
              className="editorial-input"
            >
              {PROVIDERS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </AdminField>

          {form.provider === "Other" ? (
            <AdminField label="Custom Platform Name">
              <input
                type="text"
                required
                value={customProvider}
                onChange={(e) => setCustomProvider(e.target.value)}
                placeholder="Specify platform"
                className="editorial-input"
              />
            </AdminField>
          ) : null}

          <AdminField label="Issue Date">
            <input
              type="text"
              value={form.date || ""}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              placeholder="June 2026"
              className="editorial-input"
            />
          </AdminField>

          <AdminField label="Credential ID">
            <input
              type="text"
              value={form.credentialId || ""}
              onChange={(e) => setForm({ ...form, credentialId: e.target.value })}
              className="editorial-input font-mono text-sm"
            />
          </AdminField>
        </div>

        <AdminField label="Verification URL">
          <input
            type="url"
            value={form.credentialUrl || ""}
            onChange={(e) => setForm({ ...form, credentialUrl: e.target.value })}
            placeholder="https://..."
            className="editorial-input"
          />
        </AdminField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <AdminPhotoPreview
              src={form.image}
              alt={form.title || "Certificate"}
              ratioClass="aspect-[4/3]"
              fallbackLabel="Optional photo"
              onEdit={setCropFile}
            />
          </div>
          <div className="space-y-3 sm:col-span-8">
            <AdminField label="Certificate Image URL">
              <input
                type="text"
                value={form.image || ""}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className="editorial-input"
              />
            </AdminField>
            <div className="flex flex-wrap gap-2">
              <label className="editorial-btn-secondary w-fit cursor-pointer text-xs">
                <Icon name="upload" size={14} />
                <span>{uploading ? "Uploading..." : "Crop & upload certificate"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setCropFile(f);
                    e.target.value = "";
                  }}
                  className="hidden"
                />
              </label>
              {form.image ? (
                <button
                  type="button"
                  onClick={() => setCropFile(form.image)}
                  className="editorial-btn-secondary text-xs"
                >
                  <Icon name="crop" size={14} />
                  <span>Edit / Crop</span>
                </button>
              ) : null}
            </div>
          </div>
        </div>

        <AdminStickyActions
          onCancel={onCancel}
          isSaving={saving}
          saveLabel="Save certification"
        />
      </form>

      {cropFile ? (
        <ImageCropModal
          file={cropFile}
          aspectRatio={4 / 3}
          title="Crop certificate image"
          onConfirm={handleCropConfirm}
          onCancel={() => setCropFile(null)}
        />
      ) : null}
    </>
  );
}
