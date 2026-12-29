// src/redux/store/store.js

import { configureStore } from "@reduxjs/toolkit";
import { apiSlice } from "../api/apiSlice";
import { staffApi } from "../api/staffApi";

export const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    // Grihox এর দল — আলাদা token, আলাদা cache
    [staffApi.reducerPath]: staffApi.reducer,
  },

  middleware: (getDefaultMiddleWare) =>
    getDefaultMiddleWare().concat(apiSlice.middleware, staffApi.middleware),
});