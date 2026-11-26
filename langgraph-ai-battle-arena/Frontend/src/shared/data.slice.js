import { createSlice } from "@reduxjs/toolkit";

const dataSlice = createSlice({
  name: "data",
  initialState: {
    problem: "",
    solution_1: "",
    solution_2: "",
    judgement: {
      solution_1_score: null,
      solution_2_score: null,
      solution_1_reasoning: "",
      solution_2_reasoning: "",
    },
    rounds: [],
    pendingRound: null,
    loading: false,
    error: null,
  },
  reducers: {
    setProblem: (state, action) => {
      state.problem = action.payload;
    },
    setSolution_1: (state, action) => {
      state.solution_1 = action.payload;
    },
    setSolution_2: (state, action) => {
      state.solution_2 = action.payload;
    },
    setJudgement: (state, action) => {
      state.judgement = action.payload;
    },
    startPendingRound: (state, action) => {
      state.pendingRound = action.payload;
    },
    addRound: (state, action) => {
      state.rounds.push(action.payload);
    },
    clearRounds: (state) => {
      state.rounds = [];
      state.pendingRound = null;
      state.error = null;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const {
  setProblem,
  setSolution_1,
  setSolution_2,
  setJudgement,
  startPendingRound,
  addRound,
  clearRounds,
  setLoading,
  setError,
} = dataSlice.actions;

export default dataSlice.reducer;
