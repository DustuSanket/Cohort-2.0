import { setProblem } from "../../shared/data.slice";
import { useDispatch, useSelector } from "react-redux";

const QUICK_CHIPS = [
  "Raft vs Paxos consensus",
  "REST vs GraphQL vs gRPC",
  "Optimize a slow SQL query",
  "Design a URL shortener",
];

/**
 * Eye-catching floating sticky bottom chat composer so the user can send
 * new topics continuously without refreshing or leaving the page.
 */
export default function ChatComposer({ nextRoundNumber, isBattling, onSend }) {
  const dispatch = useDispatch();
  const { problem } = useSelector((state) => state.data);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!problem.trim() || isBattling) return;
    const promptToSend = problem;
    dispatch(setProblem(""));
    await onSend(promptToSend);
  };

  return (
    <aside className="fixed bottom-4 left-0 right-0 z-40 px-4 pointer-events-none">
      <div className="max-w-[980px] mx-auto pointer-events-auto relative rounded-2xl bg-surface-dock border border-dock-border shadow-[0_14px_44px_rgba(0,0,0,0.6)] p-3 sm:p-3.5 overflow-hidden">
        {/* Top warm rim highlight so the dock pops out cleanly */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-atlas via-judge to-nova" />

        <div className="flex flex-col gap-2.5">
          {/* Quick-pick chips */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-judge shrink-0 flex items-center gap-1">
              ⚡ Quick Duel:
            </span>
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={isBattling}
                onClick={() => dispatch(setProblem(chip))}
                className="shrink-0 px-3 py-1 rounded-full bg-surface-low border border-arena-border text-ink hover:bg-surface-high hover:border-judge/50 transition-colors font-medium cursor-pointer disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input bar */}
          <form
            onSubmit={handleSubmit}
            className="bg-surface border border-dock-border rounded-xl p-1.5 flex items-center gap-2 focus-within:border-judge/70 transition-colors"
          >
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-low border border-arena-border text-xs font-mono font-bold text-ink shrink-0">
              <span className="w-2 h-2 rounded-full bg-atlas animate-pulse" />
              <span>Round {String(nextRoundNumber).padStart(2, "0")}</span>
            </div>

            <input
              type="text"
              value={problem}
              onChange={(e) => dispatch(setProblem(e.target.value))}
              disabled={isBattling}
              placeholder="Enter a topic or problem for Nvidia vs Cohere…"
              className="flex-1 min-w-0 bg-transparent px-3 py-1.5 text-sm sm:text-base text-ink placeholder:text-ink-muted focus:outline-none font-medium"
            />

            <button
              type="submit"
              disabled={!problem.trim() || isBattling}
              className="shrink-0 flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-gradient-to-r from-atlas to-[#d98448] hover:brightness-110 active:scale-95 text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>{isBattling ? "Battling…" : "Battle"}</span>
              <span>⚔️</span>
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
