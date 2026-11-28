import { useRef, useState } from "react";
import RichDescription from "./RichDescription.jsx";

/**
 * Description textarea with minimal Bold (**text**) and Bullet (- item) controls
 * plus an inline Preview toggle.
 */
const DescriptionEditor = ({
  id = "description",
  name = "description",
  value,
  onChange,
  placeholder = "Fabric weight, fit silhouette, and care instructions...",
  required = true,
}) => {
  const textareaRef = useRef(null);
  const [preview, setPreview] = useState(false);

  const emitChange = (nextValue) => {
    onChange({ target: { name, value: nextValue } });
  };

  const applyBold = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || "Heading";
    const next = `${value.slice(0, start)}**${selected}**${value.slice(end)}`;
    emitChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + 2, start + 2 + selected.length);
    });
  };

  const applyBullet = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;

    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const lineEndIdx = value.indexOf("\n", end);
    const lineEnd = lineEndIdx === -1 ? value.length : lineEndIdx;

    const block = value.slice(lineStart, lineEnd);
    const formatted = block
      .split("\n")
      .map((line) => (/^[-*•]\s+/.test(line.trim()) ? line : `- ${line}`))
      .join("\n");

    const next = `${value.slice(0, lineStart)}${formatted}${value.slice(lineEnd)}`;
    emitChange(next);
    requestAnimationFrame(() => {
      el.focus();
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]"
        >
          Description
        </label>

        <div className="flex items-center gap-1.5">
          {!preview && (
            <>
              <button
                type="button"
                onClick={applyBold}
                title="Bold heading or text (**text**)"
                className="rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#8EAF20] px-2.5 py-1 text-[11px] font-bold text-[#F3F3F5] transition-colors cursor-pointer"
              >
                B
              </button>
              <button
                type="button"
                onClick={applyBullet}
                title="Bullet list (- item)"
                className="rounded border border-[#222226] bg-[#0B0B0C] hover:border-[#8EAF20] px-2.5 py-1 text-[11px] font-semibold text-[#F3F3F5] transition-colors cursor-pointer"
              >
                &bull; List
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setPreview((prev) => !prev)}
            className={`rounded border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
              preview
                ? "border-[#8EAF20] bg-[#8EAF20]/10 text-[#8EAF20]"
                : "border-[#222226] bg-[#0B0B0C] text-[#A0A0A8] hover:text-[#F3F3F5]"
            }`}
          >
            {preview ? "Edit" : "Preview"}
          </button>
        </div>
      </div>

      {preview ? (
        <div className="min-h-[116px] rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5">
          {value?.trim() ? (
            <RichDescription text={value} />
          ) : (
            <p className="text-sm text-[#A0A0A8]/50">Nothing to preview yet.</p>
          )}
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          id={id}
          name={name}
          rows={5}
          required={required}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full rounded border border-[#222226] bg-[#0B0B0C] px-4 py-3.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none resize-y"
        />
      )}
    </div>
  );
};

export default DescriptionEditor;
