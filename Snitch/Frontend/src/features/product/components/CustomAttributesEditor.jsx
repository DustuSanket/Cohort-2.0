import { useState } from "react";

/**
 * Minimal key-value editor for variant customAttributes (e.g. Fit: Oversized, GSM: 240).
 */
const CustomAttributesEditor = ({ attributes = {}, onChange }) => {
  const [attrKey, setAttrKey] = useState("");
  const [attrValue, setAttrValue] = useState("");

  const entries = Object.entries(attributes || {});

  const handleAdd = () => {
    const k = attrKey.trim();
    const v = attrValue.trim();
    if (!k || !v) return;
    onChange({ ...attributes, [k]: v });
    setAttrKey("");
    setAttrValue("");
  };

  const handleRemove = (keyToRemove) => {
    const next = { ...attributes };
    delete next[keyToRemove];
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A0A0A8]">
        Custom Attributes
      </label>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={attrKey}
          onChange={(e) => setAttrKey(e.target.value)}
          placeholder="Attribute (e.g. Fit)"
          className="flex-1 rounded border border-[#222226] bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none"
        />
        <input
          type="text"
          value={attrValue}
          onChange={(e) => setAttrValue(e.target.value)}
          placeholder="Value (e.g. Relaxed)"
          className="flex-1 rounded border border-[#222226] bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-[#F3F3F5] placeholder:text-[#A0A0A8]/45 focus:border-[#8EAF20] focus:outline-none"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="rounded border border-[#222226] bg-[#18181C] hover:border-[#8EAF20] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F3F3F5] transition-colors cursor-pointer"
        >
          Add
        </button>
      </div>

      {entries.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {entries.map(([k, v]) => (
            <span
              key={k}
              className="inline-flex items-center gap-2 rounded border border-[#222226] bg-[#0B0B0C] px-3 py-1.5 text-xs text-[#F3F3F5]"
            >
              <span className="text-[#A0A0A8]">{k}:</span>
              <span className="font-medium">{v}</span>
              <button
                type="button"
                onClick={() => handleRemove(k)}
                aria-label={`Remove ${k}`}
                className="text-[#A0A0A8] hover:text-red-400 cursor-pointer"
              >
                &times;
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomAttributesEditor;
