import { Icon } from "../../components";
import { AdminField } from "../ui/AdminPrimitives";
import { AdminPhotoPreview } from "../ui/AdminPhotoPreview";

export function ExperienceMediaFields({
  form,
  uploading,
  updateField,
  onCropTarget,
}) {
  return (
    <div
      className="grid grid-cols-1 gap-6 border-t pt-5 sm:grid-cols-2"
      style={{ borderColor: "var(--line)" }}
    >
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
        {form.logoUrl ? (
          <div className="max-w-[160px]">
            <AdminPhotoPreview
              src={form.logoUrl}
              alt={form.org || "Company logo"}
              ratioClass="aspect-square"
              onEdit={(url) => onCropTarget({ file: url, field: "logoUrl", ratio: 1 })}
            />
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <label className="editorial-btn-secondary w-fit cursor-pointer text-xs">
            <Icon name="upload" size={14} />
            <span>{uploading ? "Uploading..." : "Crop & upload logo"}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onCropTarget({ file: f, field: "logoUrl", ratio: 1 });
                e.target.value = "";
              }}
              className="hidden"
            />
          </label>
          {form.logoUrl ? (
            <button
              type="button"
              onClick={() =>
                onCropTarget({ file: form.logoUrl, field: "logoUrl", ratio: 1 })
              }
              className="editorial-btn-secondary text-xs"
            >
              <Icon name="crop" size={14} />
              <span>Edit / Crop</span>
            </button>
          ) : null}
        </div>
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
          <AdminPhotoPreview
            src={form.photo}
            alt={form.role || ""}
            ratioClass="aspect-[16/9]"
            onEdit={(url) =>
              onCropTarget({ file: url, field: "photo", ratio: 16 / 9 })
            }
          />
        ) : null}
        <div className="flex flex-wrap gap-2">
          <label className="editorial-btn-secondary w-fit cursor-pointer text-xs">
            <Icon name="upload" size={14} />
            <span>{uploading ? "Uploading..." : "Crop & upload photo"}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onCropTarget({ file: f, field: "photo", ratio: 16 / 9 });
                e.target.value = "";
              }}
              className="hidden"
            />
          </label>
          {form.photo ? (
            <button
              type="button"
              onClick={() =>
                onCropTarget({ file: form.photo, field: "photo", ratio: 16 / 9 })
              }
              className="editorial-btn-secondary text-xs"
            >
              <Icon name="crop" size={14} />
              <span>Edit / Crop</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
