import { Icon } from "../../components";
import { AdminField } from "../ui/AdminPrimitives";
import { AdminPhotoPreview } from "../ui/AdminPhotoPreview";

export function ProfileIdentityPanel({
  form,
  updateField,
  uploading,
  onSelectPortrait,
  onSelectConnectAvatar,
  onUploadCv,
}) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AdminField label="Full Name" htmlFor="p-name">
          <input
            id="p-name"
            type="text"
            required
            value={form.name || ""}
            onChange={(e) => updateField("name", e.target.value)}
            className="editorial-input"
          />
        </AdminField>
        <AdminField label="Navbar Brand Name" htmlFor="p-short">
          <input
            id="p-short"
            type="text"
            value={form.shortName || ""}
            onChange={(e) => updateField("shortName", e.target.value)}
            className="editorial-input"
          />
        </AdminField>
        <AdminField label="Primary Role" htmlFor="p-role">
          <input
            id="p-role"
            type="text"
            value={form.role || ""}
            onChange={(e) => updateField("role", e.target.value)}
            className="editorial-input"
          />
        </AdminField>
        <AdminField label="Location" htmlFor="p-loc">
          <input
            id="p-loc"
            type="text"
            value={form.location || ""}
            onChange={(e) => updateField("location", e.target.value)}
            className="editorial-input"
          />
        </AdminField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AdminField label="Hero Headline (English)" htmlFor="p-hero-h1">
          <input
            id="p-hero-h1"
            type="text"
            value={form.heroHeadlineEn || ""}
            onChange={(e) => updateField("heroHeadlineEn", e.target.value)}
            className="editorial-input"
          />
        </AdminField>
        <AdminField label="Hero Headline (Indonesian)" htmlFor="p-hero-h1-id">
          <input
            id="p-hero-h1-id"
            type="text"
            value={form.heroHeadlineId || ""}
            onChange={(e) => updateField("heroHeadlineId", e.target.value)}
            className="editorial-input"
          />
        </AdminField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AdminField label="Hero Supporting Sentence (English)" htmlFor="p-hero-sub">
          <textarea
            id="p-hero-sub"
            rows={2}
            value={form.heroSubheadlineEn || ""}
            onChange={(e) => updateField("heroSubheadlineEn", e.target.value)}
            className="editorial-input resize-y"
          />
        </AdminField>
        <AdminField label="Hero Supporting Sentence (Indonesian)" htmlFor="p-hero-sub-id">
          <textarea
            id="p-hero-sub-id"
            rows={2}
            value={form.heroSubheadlineId || ""}
            onChange={(e) => updateField("heroSubheadlineId", e.target.value)}
            className="editorial-input resize-y"
          />
        </AdminField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AdminField label="Hero Discipline Tagline (EN)">
          <input
            type="text"
            value={form.heroMetaEn || ""}
            onChange={(e) => updateField("heroMetaEn", e.target.value)}
            placeholder="Web & Mobile Engineering"
            className="editorial-input"
          />
        </AdminField>
        <AdminField label="Hero Discipline Tagline (ID)">
          <input
            type="text"
            value={form.heroMetaId || ""}
            onChange={(e) => updateField("heroMetaId", e.target.value)}
            placeholder="Rekayasa Web & Mobile"
            className="editorial-input"
          />
        </AdminField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <AdminField label="Home Highlight Strip Label (EN)">
          <input
            type="text"
            value={form.experienceStripTitle || ""}
            onChange={(e) => updateField("experienceStripTitle", e.target.value)}
            placeholder="Experience"
            className="editorial-input"
          />
        </AdminField>
        <AdminField label="Home Highlight Strip Label (ID)">
          <input
            type="text"
            value={form.experienceStripTitleId || ""}
            onChange={(e) => updateField("experienceStripTitleId", e.target.value)}
            placeholder="Pengalaman"
            className="editorial-input"
          />
        </AdminField>
      </div>

      <div className="grid grid-cols-1 gap-6 rounded-md border p-5 sm:grid-cols-12" style={{ borderColor: "var(--line)" }}>
        <div className="sm:col-span-4">
          <AdminPhotoPreview
            src={form.avatar}
            alt={form.name || "About portrait"}
            ratioClass="aspect-[4/5]"
            fallbackLabel="About photo preview"
            onEdit={onSelectPortrait}
          />
        </div>
        <div className="space-y-4 sm:col-span-8">
          <AdminField label="About Portrait URL (Photo 1)">
            <input
              type="text"
              value={form.avatar || ""}
              onChange={(e) => updateField("avatar", e.target.value)}
              placeholder="https://..."
              className="editorial-input"
            />
          </AdminField>
          <div className="flex flex-wrap gap-3">
            <label className="editorial-btn-secondary cursor-pointer text-sm">
              <Icon name="upload" size={15} />
              <span>{uploading ? "Uploading..." : "Upload About photo"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onSelectPortrait(f);
                  e.target.value = "";
                }}
                className="hidden"
              />
            </label>
            {form.avatar ? (
              <button
                type="button"
                onClick={() => onSelectPortrait(form.avatar)}
                className="editorial-btn-secondary text-sm"
              >
                <Icon name="crop" size={15} />
                <span>Edit / Crop</span>
              </button>
            ) : null}
            <label className="editorial-btn-secondary cursor-pointer text-sm">
              <Icon name="file" size={15} />
              <span>Upload CV (PDF)</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={onUploadCv}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 rounded-md border p-5 sm:grid-cols-12" style={{ borderColor: "var(--line)" }}>
        <div className="sm:col-span-4">
          <AdminPhotoPreview
            src={form.connectAvatar}
            alt={form.name || "Connect avatar"}
            ratioClass="aspect-square rounded-full"
            fallbackLabel="Connect avatar preview"
            onEdit={onSelectConnectAvatar}
          />
        </div>
        <div className="space-y-4 sm:col-span-8">
          <AdminField label="Let's Connect Profile Photo URL (Photo 2)">
            <input
              type="text"
              value={form.connectAvatar || ""}
              onChange={(e) => updateField("connectAvatar", e.target.value)}
              placeholder="https://... (defaults to Photo 1 if empty)"
              className="editorial-input"
            />
          </AdminField>
          <div className="flex flex-wrap gap-3">
            <label className="editorial-btn-secondary cursor-pointer text-sm">
              <Icon name="upload" size={15} />
              <span>{uploading ? "Uploading..." : "Upload Connect photo"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onSelectConnectAvatar(f);
                  e.target.value = "";
                }}
                className="hidden"
              />
            </label>
            {form.connectAvatar ? (
              <button
                type="button"
                onClick={() => onSelectConnectAvatar(form.connectAvatar)}
                className="editorial-btn-secondary text-sm"
              >
                <Icon name="crop" size={15} />
                <span>Edit / Crop</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
