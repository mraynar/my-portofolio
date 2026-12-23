import { Icon, MediaFrame } from "../../components";
import { AdminField } from "../ui/AdminPrimitives";

export function ProjectMediaFields({
  title,
  image,
  uploading,
  onImageChange,
  onSelectFile,
}) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-12">
      <div className="sm:col-span-5">
        <MediaFrame
          src={image}
          alt={title || "Project thumbnail"}
          fallbackLabel="No screenshot uploaded"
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
      </div>
    </div>
  );
}
