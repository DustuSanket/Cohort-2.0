function renderInlineBold(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#F3F3F5]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

/**
 * Renders product description text supporting **bold** headings/phrases
 * and bullet list items (-, *, •).
 */
const RichDescription = ({ text }) => {
  if (!text) return null;

  const lines = text.split(/\r?\n/);
  const blocks = [];
  let currentList = [];

  const flushList = () => {
    if (currentList.length > 0) {
      blocks.push({ type: "list", items: currentList });
      currentList = [];
    }
  };

  lines.forEach((rawLine) => {
    const trimmed = rawLine.trim();
    if (/^[-*•]\s+/.test(trimmed)) {
      currentList.push(trimmed.replace(/^[-*•]\s+/, ""));
    } else {
      flushList();
      if (trimmed.length > 0) {
        blocks.push({ type: "paragraph", content: trimmed });
      }
    }
  });
  flushList();

  return (
    <div className="space-y-3 text-sm sm:text-base leading-relaxed text-[#A0A0A8]">
      {blocks.map((block, idx) => {
        if (block.type === "list") {
          return (
            <ul key={idx} className="space-y-1.5 pl-1">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8EAF20]" />
                  <span>{renderInlineBold(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        const isStandaloneHeading =
          block.content.startsWith("**") &&
          block.content.endsWith("**") &&
          block.content.indexOf("**", 2) === block.content.length - 2;

        if (isStandaloneHeading) {
          return (
            <p
              key={idx}
              className="pt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#F3F3F5]"
            >
              {block.content.slice(2, -2)}
            </p>
          );
        }

        return <p key={idx}>{renderInlineBold(block.content)}</p>;
      })}
    </div>
  );
};

export default RichDescription;
