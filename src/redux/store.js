import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import listsReducer from './slices/listsSlice';
import listItemsReducer from './slices/listItemsSlice';
import activityReducer from './slices/activitySlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    lists: listsReducer,
    listItems: listItemsReducer,
    activity: activityReducer,
    // We'll add more slices here later (ui)
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // Disable for Appwrite SDK objects
    }),
});
