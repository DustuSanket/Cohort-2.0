/**
 * Gamified "VS" clash emblem placed between the two contender cards.
 */
export default function VsBadge() {
  return (
    <div className="w-12 h-12 rounded-full bg-surface-low border-2 border-arena-border shadow-md flex flex-col items-center justify-center ring-4 ring-surface">
      <svg
        viewBox="0 0 24 24"
        className="w-3.5 h-3.5 text-judge mb-0.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14.5 17.5L3 6V3h3l11.5 11.5" />
        <path d="M13 19l6-6" />
        <path d="M16 16l4 4" />
        <path d="M19 21l2-2" />
        <path d="M9.5 6.5L21 18v3h-3L6.5 9.5" />
        <path d="M11 5L5 11" />
      </svg>
      <span className="font-mono text-[10px] font-extrabold tracking-wider text-ink leading-none">
        VS
      </span>
    </div>
  )
}
