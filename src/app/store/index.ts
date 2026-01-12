import {  configureStore } from '@reduxjs/toolkit';
import { baseApi } from '../services/baseApi';

const dummyReducer = (state = {}) => state;


export const makeStore = () => {
  return configureStore({
    reducer: {
      dummy: dummyReducer,
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(baseApi.middleware),
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
