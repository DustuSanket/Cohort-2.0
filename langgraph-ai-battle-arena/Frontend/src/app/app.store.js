import { configureStore } from "@reduxjs/toolkit";
import dataReducer from "../shared/data.slice";

export const store = configureStore({
  reducer: {
    data: dataReducer,
  },
});

export default store;
