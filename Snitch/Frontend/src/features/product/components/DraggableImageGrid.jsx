import { useState } from "react";
import { getOptimizedImageUrl } from "../utils/imageOptimization.js";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_IMAGES = 7;

/**
 * Shared image uploader with 5MB per-file validation and drag-and-drop reordering.
 * Index 0 is always marked as MAIN.
 */
const DraggableImageGrid = ({ images, onChange, onError, inputId = "product-images" }) => {
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;

    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      onError?.(`Maximum ${MAX_IMAGES} images allowed.`);
      return;
    }

    const oversized = files.filter((f) => f.size > MAX_FILE_SIZE_BYTES);
    if (oversized.length > 0) {
      const names = oversized.map((f) => f.name).join(", ");
      onError?.(`Image size exceeds 5MB limit: ${names}`);
      return;
    }

    if (files.length > remaining) {
      onError?.(`Only ${remaining} more image(s) can be added (max ${MAX_IMAGES}).`);
    } else {
      onError?.(null);
    }

    const added = files.slice(0, remaining).map((file) => ({
      file,
      url: URL.createObjectURL(file),
      name: file.name,
      isNew: true,
    }));

    onChange([...images, ...added]);
  };

  const handleRemove = (index) => {
    onError?.(null);
    const target = images[index];
    if (target?.isNew && target?.url) {
      URL.revokeObjectURL(target.url);
    }
    onChange(images.filter((_, idx) => idx !== index));
  };

  const handleDragStart = (index) => {
    setDragIndex(index);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (dropIndex) => {
    if (dragIndex === null || dragIndex === dropIndex) {
      setDragIndex(null);
      setDragOverIndex(null);
      return;
    }
    const reordered = [...images];
    const [moved] = reordered.splice(dragIndex, 1);
    reordered.splice(dropIndex, 0, moved);
    onChange(reordered);
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
          Product Images ({images.length}/{MAX_IMAGES})
        </label>
        <span className="text-[11px] text-[#A0A0A8]/70">
          Min 1, max 7 • Max 5MB each • Drag to reorder
        </span>
      </div>

      <label
        htmlFor={inputId}
        className={`flex flex-col items-center justify-center rounded border border-dashed border-[#222226] bg-[#0B0B0C] px-6 py-7 text-center transition-colors ${
          images.length >= MAX_IMAGES
            ? "opacity-50 cursor-not-allowed"
            : "hover:border-[#8EAF20]/60 cursor-pointer"
        }`}
      >
        <span className="text-sm font-medium text-[#F3F3F5]">
          Click to upload garment photos
        </span>
        <span className="mt-1 text-xs text-[#A0A0A8]">
          PNG, JPG, or WEBP • Max 5MB per file
        </span>
        <input
          id={inputId}
          type="file"
          accept="image/*"
          multiple
          disabled={images.length >= MAX_IMAGES}
          onChange={handleFileSelect}
          className="sr-only"
        />
      </label>

      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3 pt-2">
          {images.map((img, idx) => {
            const isDragging = dragIndex === idx;
            const isOver = dragOverIndex === idx && dragIndex !== idx;
            return (
              <div
                key={img.fileId || img.url || idx}
                draggable
                onDragStart={() => handleDragStart(idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDrop={() => handleDrop(idx)}
                onDragEnd={handleDragEnd}
                className={`group relative aspect-[3/4] overflow-hidden rounded border bg-[#0B0B0C] cursor-grab active:cursor-grabbing transition-all ${
                  isOver
                    ? "border-[#8EAF20] scale-[1.03]"
                    : isDragging
                      ? "border-[#8EAF20]/50 opacity-50"
                      : "border-[#222226]"
                }`}
              >
                <img
                  src={getOptimizedImageUrl(img.url, 300)}
                  alt={img.name || `Product ${idx + 1}`}
                  className="pointer-events-none h-full w-full object-cover"
                />
                {idx === 0 && (
                  <span className="absolute left-1.5 top-1.5 rounded bg-[#8EAF20] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#0B0B0C]">
                    Main
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  aria-label={`Remove image ${idx + 1}`}
                  className="absolute right-1.5 top-1.5 rounded bg-[#0B0B0C]/85 px-1.5 py-0.5 text-[10px] text-[#F3F3F5] hover:text-red-400 cursor-pointer"
                >
                  &times;
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DraggableImageGrid;
