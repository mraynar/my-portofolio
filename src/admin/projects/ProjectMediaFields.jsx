import { Icon } from "../../components";
import { AdminField } from "../ui/AdminPrimitives";
import { AdminPhotoPreview } from "../ui/AdminPhotoPreview";

export function ProjectMediaFields({
  title,
  image,
  demoUrl,
  uploading,
  onImageChange,
  onDemoUrlChange,
  onSelectFile,
}) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-12">
      <div className="sm:col-span-5">
        <AdminPhotoPreview
          src={image}
          alt={title || "Project thumbnail"}
          fallbackLabel="No screenshot uploaded"
          onEdit={onSelectFile}
        />
      </div>
      <div className="space-y-4 sm:col-span-7">
        <AdminField label="Thumbnail URL">
          <input
            type="text"
            value={image || ""}
            onChange={(e) => onImageChange(e.target.value)}
            placeholder="https://..."
            className="editorial-input"
          />
        </AdminField>
        <div className="flex flex-wrap gap-3">
          <label className="editorial-btn-secondary w-fit cursor-pointer text-sm">
            <Icon name="upload" size={15} />
            <span>{uploading ? "Uploading..." : "Crop & upload screenshot"}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onSelectFile(f);
                e.target.value = "";
              }}
              className="hidden"
            />
          </label>
          {image ? (
            <button
              type="button"
              onClick={() => onSelectFile(image)}
              className="editorial-btn-secondary text-sm"
            >
              <Icon name="crop" size={15} />
              <span>Edit / Crop</span>
            </button>
          ) : null}
        </div>
        <p className="text-xs" style={{ color: "var(--muted)" }}>
          After uploading or cropping, click Save project below to publish the new image.
        </p>
        <AdminField label="Project URL (Optional)" htmlFor="pr-demo-url">
          <input
            id="pr-demo-url"
            type="url"
            value={demoUrl || ""}
            onChange={(e) => onDemoUrlChange(e.target.value)}
            placeholder="https://your-project-url.com"
            className="editorial-input"
          />
        </AdminField>
      </div>
    </div>
  );
}
