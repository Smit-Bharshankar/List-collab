import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { databases, config } from '../../utils/appwrite';
import { Query, Permission, Role } from 'appwrite';

// Async thunk to fetch activity logs for a specific list
export const fetchActivityLogs = createAsyncThunk(
  'activity/fetchActivityLogs',
  async (listId, { rejectWithValue }) => {
    try {
      const response = await databases.listDocuments(
        config.databaseId,
        config.activityLogsCollectionId,
        [Query.equal('listId', listId), Query.orderDesc('$createdAt'), Query.limit(50)]
      );
      return response.documents;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async thunk to create an activity log
export const createActivityLog = createAsyncThunk(
  'activity/createActivityLog',
  async ({ listId, action, message, userId }, { rejectWithValue }) => {
    try {
      const response = await databases.createDocument(
        config.databaseId,
        config.activityLogsCollectionId,
        'unique()',
        {
          listId,
          action,
          message,
          userId,
        },
        [
          Permission.read(Role.any()),
          Permission.delete(Role.user(userId)),
        ]
      );
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const activitySlice = createSlice({
  name: 'activity',
  initialState: {
    logs: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    clearLogs: (state) => {
      state.logs = [];
    },
    clearError: (state) => {
      state.error = null;
    },
    // For real-time updates
    addLogRealtime: (state, action) => {
      // Check if log already exists to prevent duplicates
      const exists = state.logs.some((log) => log.$id === action.payload.$id);
      if (!exists) {
        state.logs.unshift(action.payload);
        // Keep only last 50 logs
        if (state.logs.length > 50) {
          state.logs = state.logs.slice(0, 50);
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Activity Logs
      .addCase(fetchActivityLogs.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchActivityLogs.fulfilled, (state, action) => {
        state.logs = action.payload;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchActivityLogs.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create Activity Log
      .addCase(createActivityLog.fulfilled, (state, action) => {
        state.logs.unshift(action.payload);
        // Keep only last 50 logs
        if (state.logs.length > 50) {
          state.logs = state.logs.slice(0, 50);
        }
      })
      .addCase(createActivityLog.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearLogs, clearError, addLogRealtime } = activitySlice.actions;
export default activitySlice.reducer;
