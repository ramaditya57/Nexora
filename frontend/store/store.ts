import { configureStore } from "@reduxjs/toolkit";
import spacesReducer from "./slices/spaces.slice";
import notificationReducer from "./slices/notification.slice";

export const store = configureStore({
  reducer: {
    spaces: spacesReducer,
    notifications: notificationReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
