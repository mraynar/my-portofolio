// Resolve appropriate file extension from uploaded image MIME type
export function getImageExtension(file) {
  if (file?.type === "image/png") return "png";
  if (file?.type === "image/webp") return "webp";
  if (file?.type === "image/svg+xml") return "svg";
  return "jpg";
}

// Canvas helper exporting cropped rectangular images as File and Data URL
export async function exportCroppedImage({
  imageSrc,
  naturalSize,
  cropBox,
  baseW,
  baseH,
  pan,
  zoom,
  rotation,
  originalFile,
}) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  await new Promise((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Failed to read image data."));
    img.src = imageSrc;
  });

  const nw = img.naturalWidth || naturalSize.width;
  const nh = img.naturalHeight || naturalSize.height;
  if (nw <= 0 || nh <= 0) {
    throw new Error("Image dimensions are not ready.");
  }

  const nativeCropW = Math.round(nw * (cropBox.width / (baseW * zoom)));
  const targetW = Math.min(Math.max(nativeCropW, Math.round(cropBox.width * 2)), 3840);
  const targetH = Math.round(targetW * (cropBox.height / cropBox.width));
  const isPng = originalFile?.type === "image/png" || /\.png$/i.test(originalFile?.name || "");

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d", { alpha: isPng });
  if (!ctx) throw new Error("Canvas context unavailable.");

  if (!isPng) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetW, targetH);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const scale = targetW / cropBox.width;
  ctx.save();
  ctx.translate(targetW / 2 + pan.x * scale, targetH / 2 + pan.y * scale);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.drawImage(
    img,
    -(baseW * scale * zoom) / 2,
    -(baseH * scale * zoom) / 2,
    baseW * scale * zoom,
    baseH * scale * zoom
  );
  ctx.restore();

  const outMime = isPng ? "image/png" : "image/webp";
  const outExt = isPng ? "png" : "webp";
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, outMime, isPng ? undefined : 0.98)
  );
  if (!blob) throw new Error("Failed to encode cropped image.");

  const baseName =
    originalFile && typeof originalFile === "object" && originalFile.name
      ? originalFile.name.replace(/\.[^/.]+$/, "")
      : "cropped-image";
  const croppedFile = new File([blob], `${baseName}-cropped.${outExt}`, {
    type: outMime,
  });
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to preview cropped image."));
    reader.readAsDataURL(blob);
  });

  return { file: croppedFile, dataUrl };
}
