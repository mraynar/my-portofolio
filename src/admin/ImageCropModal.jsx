import { useState, useRef, useEffect, useCallback } from "react";
import { Icon } from "../components";
import { exportCroppedImage } from "./cropUtils";
import { CropControlsBar } from "./CropControlsBar";

const PRESETS = [
  { id: "4-5", label: "4:5 Portrait", ratio: 4 / 5 },
  { id: "16-10", label: "16:10 Project", ratio: 16 / 10 },
  { id: "16-9", label: "16:9 Wide", ratio: 16 / 9 },
  { id: "1-1", label: "1:1 Logo", ratio: 1 },
  { id: "free", label: "Original", ratio: null },
];

export default function ImageCropModal({
  file,
  aspectRatio = 16 / 10,
  title = "Adjust image",
  description = "Drag and zoom to frame the image before uploading.",
  onConfirm,
  onCancel,
}) {
  const containerRef = useRef(null);
  const imgWrapperRef = useRef(null);
  const [naturalSize, setNaturalSize] = useState({ width: 1, height: 1 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [activeRatio, setActiveRatio] = useState(aspectRatio);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [imageSrc, setImageSrc] = useState(typeof file === "string" ? file : null);
  const [errorText, setErrorText] = useState("");
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const pendingPanRef = useRef({ x: 0, y: 0 });
  const pendingZoomRef = useRef(1);
  const [containerSize, setContainerSize] = useState({ width: 500, height: 320 });

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === "Escape") onCancel?.();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [onCancel]);

  useEffect(() => {
    pendingZoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    let active = true;
    if (!file) return undefined;
    if (typeof file === "string") {
      if (file.startsWith("http")) {
        fetch(file)
          .then((r) => r.blob())
          .then((blob) => {
            if (!active) return;
            const reader = new FileReader();
            reader.onload = () => {
              if (active && typeof reader.result === "string") setImageSrc(reader.result);
            };
            reader.readAsDataURL(blob);
          })
          .catch(() => {
            if (active) {
              setErrorText(
                "Could not load remote URL for cropping. Upload a local file instead."
              );
            }
          });
      }
      return undefined;
    }
    if (file instanceof Blob) {
      const reader = new FileReader();
      reader.onload = () => {
        if (active && typeof reader.result === "string") setImageSrc(reader.result);
      };
      reader.readAsDataURL(file);
    }
    return () => {
      active = false;
    };
  }, [file]);

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setContainerSize({ width: rect.width, height: rect.height });
        }
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const getCropBoxSize = useCallback(() => {
    const maxW = Math.max(containerSize.width - 40, 120);
    const maxH = Math.max(containerSize.height - 40, 120);
    const ratio = activeRatio !== null ? activeRatio : naturalSize.width / naturalSize.height;
    let w = maxW;
    let h = w / ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    return { width: Math.round(w), height: Math.round(h) };
  }, [containerSize, activeRatio, naturalSize]);

  const cropBox = getCropBoxSize();
  const scaleToCover = Math.max(
    cropBox.width / naturalSize.width,
    cropBox.height / naturalSize.height
  );
  const baseW = naturalSize.width * scaleToCover;
  const baseH = naturalSize.height * scaleToCover;

  const handlePointerDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    pendingPanRef.current = { x: pan.x, y: pan.y };
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const nextX = dragStartRef.current.panX + (e.clientX - dragStartRef.current.x);
    const nextY = dragStartRef.current.panY + (e.clientY - dragStartRef.current.y);
    pendingPanRef.current = { x: nextX, y: nextY };
    if (imgWrapperRef.current) {
      imgWrapperRef.current.style.transform = `translate3d(${nextX}px, ${nextY}px, 0) scale(${pendingZoomRef.current}) rotate(${rotation}deg)`;
    }
  };

  const handlePointerUp = (e) => {
    if (!isDragging) return;
    setPan(pendingPanRef.current);
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const factor = 1 - Math.min(Math.max(e.deltaY * 0.002, -0.12), 0.12);
    const nextZoom = Number(Math.min(Math.max(pendingZoomRef.current * factor, 1), 3).toFixed(3));
    pendingZoomRef.current = nextZoom;
    setZoom(nextZoom);
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    pendingPanRef.current = { x: 0, y: 0 };
    pendingZoomRef.current = 1;
    setRotation(0);
  };

  const handleApply = async () => {
    if (isProcessing || !imageSrc) return;
    setIsProcessing(true);
    setErrorText("");
    try {
      const noTransform =
        zoom === 1 && pan.x === 0 && pan.y === 0 && rotation === 0;
      const ratioMatches =
        activeRatio === null ||
        Math.abs(naturalSize.width / naturalSize.height - activeRatio) <= 0.03;
      if (file instanceof File && noTransform && ratioMatches) {
        await onConfirm(file, imageSrc);
        return;
      }
      const output = await exportCroppedImage({
        imageSrc,
        naturalSize,
        cropBox,
        baseW,
        baseH,
        pan,
        zoom,
        rotation,
        originalFile: file,
      });
      await onConfirm(output.file, output.dataUrl);
    } catch (err) {
      setErrorText(err?.message || "Failed to process image.");
      setIsProcessing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-md border p-6"
        style={{ backgroundColor: "var(--canvas)", borderColor: "var(--line)", color: "var(--ink)" }}
      >
        <div className="mb-4 flex items-start justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--line)" }}>
          <div>
            <h2 id="crop-modal-title" className="text-lg font-medium">{title}</h2>
            <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>{description}</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close crop dialog"
            className="editorial-btn-secondary min-w-[44px] px-3"
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          {PRESETS.map((p) => {
            const active = activeRatio === p.ratio;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setActiveRatio(p.ratio);
                  handleReset();
                }}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded border px-3 text-xs font-medium"
                style={{
                  backgroundColor: active ? "var(--ink)" : "transparent",
                  color: active ? "var(--canvas)" : "var(--ink)",
                  borderColor: active ? "var(--ink)" : "var(--line)",
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div
          ref={containerRef}
          onWheel={handleWheel}
          className="relative flex h-[280px] items-center justify-center overflow-hidden rounded border bg-neutral-950 select-none sm:h-[320px]"
          style={{ borderColor: "var(--line)" }}
        >
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative cursor-grab overflow-hidden border border-white/80 active:cursor-grabbing"
            style={{ width: `${cropBox.width}px`, height: `${cropBox.height}px` }}
          >
            {imageSrc ? (
              <div
                ref={imgWrapperRef}
                className="pointer-events-none flex h-full w-full items-center justify-center"
                style={{ transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom}) rotate(${rotation}deg)` }}
              >
                <img
                  src={imageSrc}
                  alt="Crop preview"
                  onLoad={(e) =>
                    setNaturalSize({
                      width: e.currentTarget.naturalWidth || 1,
                      height: e.currentTarget.naturalHeight || 1,
                    })
                  }
                  className="max-w-none"
                  style={{ width: `${baseW}px`, height: `${baseH}px` }}
                />
              </div>
            ) : null}
          </div>
        </div>

        {errorText ? (
          <p className="mt-3 text-sm" style={{ color: "var(--danger)" }}>{errorText}</p>
        ) : null}

        <CropControlsBar
          zoom={zoom}
          onZoomChange={setZoom}
          onRotate={() => setRotation((r) => (r + 90) % 360)}
          onReset={handleReset}
          onCancel={onCancel}
          onApply={handleApply}
          isProcessing={isProcessing}
        />
      </div>
    </div>
  );
}
