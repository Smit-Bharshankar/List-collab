import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { databases, config } from '../../utils/appwrite';
import { Query, Permission, Role } from 'appwrite';

// Async thunk to fetch items for a specific list
export const fetchListItems = createAsyncThunk(
  'listItems/fetchListItems',
  async (listId, { rejectWithValue }) => {
    try {
      const response = await databases.listDocuments(
        config.databaseId,
        config.listItemsCollectionId,
        [Query.equal('listId', listId), Query.orderAsc('index')]
      );
      return response.documents;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async thunk to create a new item
export const createListItem = createAsyncThunk(
  'listItems/createListItem',
  async ({ listId, text, userId }, { rejectWithValue, getState }) => {
    try {
      const state = getState();
      const existingItems = state.listItems.items;
      const nextIndex = existingItems.length;

      const response = await databases.createDocument(
        config.databaseId,
        config.listItemsCollectionId,
        'unique()',
        {
          listId,
          text,
          checked: false,
          index: nextIndex,
          createdBy: userId,
          updatedBy: userId,
        },
        [
          Permission.read(Role.any()),
          Permission.update(Role.any()),
          Permission.delete(Role.any()),
        ]
      );
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async thunk to update an item
export const updateListItem = createAsyncThunk(
  'listItems/updateListItem',
  async ({ itemId, updates, userId }, { rejectWithValue }) => {
    try {
      const response = await databases.updateDocument(
        config.databaseId,
        config.listItemsCollectionId,
        itemId,
        {
          ...updates,
          updatedBy: userId,
        }
      );
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async thunk to delete an item
export const deleteListItem = createAsyncThunk(
  'listItems/deleteListItem',
  async (itemId, { rejectWithValue }) => {
    try {
      await databases.deleteDocument(
        config.databaseId,
        config.listItemsCollectionId,
        itemId
      );
      return itemId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async thunk to toggle item checked status
export const toggleItemChecked = createAsyncThunk(
  'listItems/toggleItemChecked',
  async ({ itemId, checked, userId }, { rejectWithValue }) => {
    try {
      const response = await databases.updateDocument(
        config.databaseId,
        config.listItemsCollectionId,
        itemId,
        {
          checked,
          updatedBy: userId,
        }
      );
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async thunk to reorder items (batch update indexes)
export const reorderItems = createAsyncThunk(
  'listItems/reorderItems',
  async ({ items, userId }, { rejectWithValue }) => {
    try {
      // Update all item indexes
      const updatePromises = items.map((item, index) =>
        databases.updateDocument(
          config.databaseId,
          config.listItemsCollectionId,
          item.$id,
          {
            index,
            updatedBy: userId,
          }
        )
      );

      await Promise.all(updatePromises);
      return items;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const listItemsSlice = createSlice({
  name: 'listItems',
  initialState: {
    items: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearItems: (state) => {
      state.items = [];
    },
    // Optimistic reorder for better UX
    reorderItemsOptimistic: (state, action) => {
      state.items = action.payload;
    },
    // For real-time updates
    addItemRealtime: (state, action) => {
      // Check if item already exists to prevent duplicates
      const exists = state.items.some((item) => item.$id === action.payload.$id);
      if (!exists) {
        state.items.push(action.payload);
      }
    },
    updateItemRealtime: (state, action) => {
      const index = state.items.findIndex((item) => item.$id === action.payload.$id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
    deleteItemRealtime: (state, action) => {
      state.items = state.items.filter((item) => item.$id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch List Items
      .addCase(fetchListItems.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchListItems.fulfilled, (state, action) => {
        state.items = action.payload;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(fetchListItems.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create List Item
      .addCase(createListItem.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createListItem.fulfilled, (state, action) => {
        state.items.push(action.payload);
        state.isLoading = false;
        state.error = null;
      })
      .addCase(createListItem.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update List Item
      .addCase(updateListItem.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item.$id === action.payload.$id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(updateListItem.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Delete List Item
      .addCase(deleteListItem.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.$id !== action.payload);
      })
      .addCase(deleteListItem.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Toggle Item Checked
      .addCase(toggleItemChecked.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item.$id === action.payload.$id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      // Reorder Items
      .addCase(reorderItems.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(reorderItems.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const {
  clearError,
  clearItems,
  reorderItemsOptimistic,
  addItemRealtime,
  updateItemRealtime,
  deleteItemRealtime,
} = listItemsSlice.actions;

export default listItemsSlice.reducer;
