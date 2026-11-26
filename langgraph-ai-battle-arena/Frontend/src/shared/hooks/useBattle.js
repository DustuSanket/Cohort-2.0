import { useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getData } from "../services/data.api";
import {
  setProblem,
  setSolution_1,
  setSolution_2,
  setJudgement,
  startPendingRound,
  addRound,
  clearRounds,
  setLoading,
  setError,
} from "../data.slice";

/**
 * Manages the 4-layer battle flow:
 * Service (data.api.js) -> Hook (useBattle.js) -> Redux (data.slice.js) -> UI (App.jsx)
 */
export function useBattle() {
  const dispatch = useDispatch();
  const { rounds, pendingRound, loading, error } = useSelector(
    (state) => state.data,
  );

  const sendBattleHandler = useCallback(
    async (problemText) => {
      const trimmed = problemText.trim();
      if (!trimmed || pendingRound || loading) return;

      const nextRoundNumber = rounds.length + 1;
      dispatch(setError(null));
      dispatch(setLoading(true));
      dispatch(setProblem(trimmed));
      dispatch(
        startPendingRound({
          roundNumber: nextRoundNumber,
          problem: trimmed,
        }),
      );

      try {
        const data = await getData(trimmed);
        const result = data.result ?? data;
        const { solution_1, solution_2, judgement } = result;

        dispatch(setSolution_1(solution_1));
        dispatch(setSolution_2(solution_2));
        dispatch(setJudgement(judgement));
        dispatch(
          addRound({
            id: `round-${Date.now()}`,
            roundNumber: nextRoundNumber,
            problem: result.problem || trimmed,
            solution_1,
            solution_2,
            judgement,
          }),
        );

        return { success: true, data };
      } catch (err) {
        const message =
          err.response?.data?.message ||
          err.message ||
          "Battle failed. Please try again.";
        dispatch(setError(message));
        return {
          success: false,
          message,
          status: err.response?.status,
        };
      } finally {
        dispatch(startPendingRound(null));
        dispatch(setLoading(false));
      }
    },
    [dispatch, rounds.length, pendingRound, loading],
  );

  const clearArena = useCallback(() => {
    dispatch(clearRounds());
  }, [dispatch]);

  const scoreboard = useMemo(() => {
    return rounds.reduce(
      (acc, r) => {
        const s1 = r.judgement?.solution_1_score ?? 0;
        const s2 = r.judgement?.solution_2_score ?? 0;
        if (s1 > s2) acc.atlas += 1;
        else if (s2 > s1) acc.nova += 1;
        else acc.ties += 1;
        return acc;
      },
      { atlas: 0, nova: 0, ties: 0 },
    );
  }, [rounds]);

  return {
    rounds,
    pendingRound,
    loading,
    error,
    isBattling: Boolean(pendingRound) || loading,
    scoreboard,
    sendBattleHandler,
    sendChallenge: sendBattleHandler,
    clearArena,
  };
}
