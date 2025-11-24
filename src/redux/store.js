import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import listsReducer from './slices/listsSlice';
import listItemsReducer from './slices/listItemsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    lists: listsReducer,
    listItems: listItemsReducer,
    // We'll add more slices here later (ui, activity)
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // Disable for Appwrite SDK objects
    }),
});
