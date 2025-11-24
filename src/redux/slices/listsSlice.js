import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { databases, config } from '../../utils/appwrite';
import { Query, Permission, Role } from 'appwrite';

// Async thunk to fetch user's own lists
export const fetchMyLists = createAsyncThunk(
  'lists/fetchMyLists',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await databases.listDocuments(
        config.databaseId,
        config.listsCollectionId,
        [Query.equal('ownerId', userId), Query.orderDesc('$createdAt')]
      );
      return response.documents;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async thunk to fetch lists shared with user
export const fetchSharedLists = createAsyncThunk(
  'lists/fetchSharedLists',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await databases.listDocuments(
        config.databaseId,
        config.listsCollectionId,
        [Query.contains('collaborators', userId), Query.orderDesc('$createdAt')]
      );
      return response.documents;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async thunk to create a new list
export const createList = createAsyncThunk(
  'lists/createList',
  async ({ title, description, isPublic, userId }, { rejectWithValue }) => {
    try {
      const response = await databases.createDocument(
        config.databaseId,
        config.listsCollectionId,
        'unique()',
        {
          title,
          description: description || '',
          ownerId: userId,
          collaborators: [],
          roleMap: JSON.stringify({}),
          isPublic: isPublic || false,
        },
        [
          Permission.read(Role.any()),
          Permission.update(Role.user(userId)),
          Permission.delete(Role.user(userId)),
        ]
      );
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async thunk to update a list
export const updateList = createAsyncThunk(
  'lists/updateList',
  async ({ listId, updates }, { rejectWithValue }) => {
    try {
      const response = await databases.updateDocument(
        config.databaseId,
        config.listsCollectionId,
        listId,
        updates
      );
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async thunk to delete a list
export const deleteList = createAsyncThunk(
  'lists/deleteList',
  async (listId, { rejectWithValue }) => {
    try {
      await databases.deleteDocument(
        config.databaseId,
        config.listsCollectionId,
        listId
      );
      return listId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async thunk to copy a list
export const copyList = createAsyncThunk(
  'lists/copyList',
  async ({ originalListId, userId }, { rejectWithValue }) => {
    try {
      // Fetch the original list
      const originalList = await databases.getDocument(
        config.databaseId,
        config.listsCollectionId,
        originalListId
      );

      // Create a copy
      const response = await databases.createDocument(
        config.databaseId,
        config.listsCollectionId,
        'unique()',
        {
          title: `${originalList.title} (Copy)`,
          description: originalList.description,
          ownerId: userId,
          collaborators: [],
          roleMap: JSON.stringify({}),
          isPublic: false,
        },
        [
          Permission.read(Role.any()),
          Permission.update(Role.user(userId)),
          Permission.delete(Role.user(userId)),
        ]
      );

      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const listsSlice = createSlice({
  name: 'lists',
  initialState: {
    myLists: [],
    sharedLists: [],
    templates: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    // For real-time updates
    addListRealtime: (state, action) => {
      const list = action.payload;
      // Add to appropriate array based on ownership
      if (list.ownerId === action.payload.currentUserId) {
        // Check if list already exists to prevent duplicates
        const exists = state.myLists.some((l) => l.$id === list.$id);
        if (!exists) {
          state.myLists.unshift(list);
        }
      } else {
        // Check if list already exists to prevent duplicates
        const exists = state.sharedLists.some((l) => l.$id === list.$id);
        if (!exists) {
          state.sharedLists.unshift(list);
        }
      }
    },
    updateListRealtime: (state, action) => {
      const updatedList = action.payload;
      // Update in myLists
      const myIndex = state.myLists.findIndex((list) => list.$id === updatedList.$id);
      if (myIndex !== -1) {
        state.myLists[myIndex] = updatedList;
      }
      // Update in sharedLists
      const sharedIndex = state.sharedLists.findIndex((list) => list.$id === updatedList.$id);
      if (sharedIndex !== -1) {
        state.sharedLists[sharedIndex] = updatedList;
      }
    },
    deleteListRealtime: (state, action) => {
      const listId = action.payload;
      state.myLists = state.myLists.filter((list) => list.$id !== listId);
      state.sharedLists = state.sharedLists.filter((list) => list.$id !== listId);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch My Lists
      .addCase(fetchMyLists.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchMyLists.fulfilled, (state, action) => {
        state.myLists = action.payload;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchMyLists.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch Shared Lists
      .addCase(fetchSharedLists.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchSharedLists.fulfilled, (state, action) => {
        state.sharedLists = action.payload;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchSharedLists.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create List
      .addCase(createList.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createList.fulfilled, (state, action) => {
        state.myLists.unshift(action.payload);
        state.isLoading = false;
        state.error = null;
      })
      .addCase(createList.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update List
      .addCase(updateList.fulfilled, (state, action) => {
        const updatedList = action.payload;
        const index = state.myLists.findIndex((list) => list.$id === updatedList.$id);
        if (index !== -1) {
          state.myLists[index] = updatedList;
        }
      })
      .addCase(updateList.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Delete List
      .addCase(deleteList.fulfilled, (state, action) => {
        const listId = action.payload;
        state.myLists = state.myLists.filter((list) => list.$id !== listId);
        state.sharedLists = state.sharedLists.filter((list) => list.$id !== listId);
      })
      .addCase(deleteList.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Copy List
      .addCase(copyList.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(copyList.fulfilled, (state, action) => {
        state.myLists.unshift(action.payload);
        state.isLoading = false;
      })
      .addCase(copyList.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, addListRealtime, updateListRealtime, deleteListRealtime } =
  listsSlice.actions;
export default listsSlice.reducer;
