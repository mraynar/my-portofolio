import { Icon, MediaFrame } from "../../components";

export function AdminPhotoPreview({
  src,
  alt,
  ratioClass = "aspect-[16/10]",
  fallbackLabel = "No image uploaded",
  onEdit,
}) {
  const hasSrc = Boolean(src && String(src).trim());

  if (!hasSrc || !onEdit) {
    return (
      <MediaFrame
        src={src}
        alt={alt}
        ratioClass={ratioClass}
        fallbackLabel={fallbackLabel}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => onEdit(src)}
      aria-label={`Edit and crop ${alt || "image"}`}
      className="group relative block w-full cursor-pointer text-left"
    >
      <MediaFrame
        src={src}
        alt={alt}
        ratioClass={ratioClass}
        fallbackLabel={fallbackLabel}
        className="transition-colors duration-150 group-hover:border-[var(--ink)]"
      />
      <span
        className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium opacity-90 transition-opacity duration-150 group-hover:opacity-100"
        style={{
          backgroundColor: "var(--canvas)",
          color: "var(--ink)",
          borderColor: "var(--line)",
        }}
      >
        <Icon name="crop" size={13} />
        <span>Edit / Crop</span>
      </span>
    </button>
  );
}
