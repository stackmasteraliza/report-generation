import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { pastRecipientsService, normalizeRecipientData } from '../../services/pastRecipientsService';

// Async thunk for loading past recipients by category
export const loadPastRecipientsByCategory = createAsyncThunk(
  'pastRecipients/loadByCategory',
  async ({ category, forceRefresh = false }, { getState, rejectWithValue }) => {
    try {
      const state = getState();
      const existingData = state.pastRecipients.dataByCategory[category];
      
      // Skip loading if data exists and not forcing refresh
      if (existingData && !forceRefresh) {
        return { category, data: existingData };
      }

      const response = await pastRecipientsService.getPastRecipients({
        category,
        page: 1,
        limit: 100, // Respect API limit of 100
        sortBy: 'year',
        sortOrder: 'desc'
      });

      return {
        category,
        data: (response.data || []).map(normalizeRecipientData)
      };
    } catch (error) {
      return rejectWithValue({
        category,
        error: error.response?.data?.message || error.message || 'Failed to load recipients'
      });
    }
  }
);

// Async thunk for updating a past recipient
export const updatePastRecipient = createAsyncThunk(
  'pastRecipients/update',
  async ({ id, data }, { dispatch, rejectWithValue }) => {
    try {
      const response = await pastRecipientsService.updatePastRecipient(id, data);
      
      // After successful update, refresh the category data
      if (data.category) {
        dispatch(loadPastRecipientsByCategory({ 
          category: data.category, 
          forceRefresh: true 
        }));
      }
      
      return { id, data: response };
    } catch (error) {
      return rejectWithValue({
        id,
        error: error.response?.data?.message || error.message || 'Failed to update recipient'
      });
    }
  }
);

// Async thunk for creating a past recipient
export const createPastRecipient = createAsyncThunk(
  'pastRecipients/create',
  async (data, { dispatch, rejectWithValue }) => {
    try {
      const response = await pastRecipientsService.createPastRecipient(data);
      
      // After successful creation, refresh the category data
      if (data.category) {
        dispatch(loadPastRecipientsByCategory({ 
          category: data.category, 
          forceRefresh: true 
        }));
      }
      
      return response;
    } catch (error) {
      return rejectWithValue({
        error: error.response?.data?.message || error.message || 'Failed to create recipient'
      });
    }
  }
);

// Async thunk for deleting a past recipient
export const deletePastRecipient = createAsyncThunk(
  'pastRecipients/delete',
  async ({ id, category }, { dispatch, rejectWithValue }) => {
    try {
      await pastRecipientsService.deletePastRecipient(id);
      
      // After successful deletion, refresh the category data
      if (category) {
        dispatch(loadPastRecipientsByCategory({ 
          category, 
          forceRefresh: true 
        }));
      }
      
      return { id };
    } catch (error) {
      return rejectWithValue({
        id,
        error: error.response?.data?.message || error.message || 'Failed to delete recipient'
      });
    }
  }
);

const pastRecipientsSlice = createSlice({
  name: 'pastRecipients',
  initialState: {
    // Store data by category for efficient access
    dataByCategory: {},
    // Loading states by category
    loadingByCategory: {},
    // Error states by category
    errorsByCategory: {},
    // Global loading state for operations
    isUpdating: false,
    isCreating: false,
    isDeleting: false,
    // Last update timestamp for cache invalidation
    lastUpdated: null,
  },
  reducers: {
    // Clear data for a specific category
    clearCategoryData: (state, action) => {
      const category = action.payload;
      delete state.dataByCategory[category];
      delete state.loadingByCategory[category];
      delete state.errorsByCategory[category];
    },
    
    // Clear all data (useful for logout)
    clearAllData: (state) => {
      state.dataByCategory = {};
      state.loadingByCategory = {};
      state.errorsByCategory = {};
      state.lastUpdated = null;
    },
    
    // Manually update a recipient in the store (for optimistic updates)
    updateRecipientInStore: (state, action) => {
      const { category, id, data } = action.payload;
      const categoryData = state.dataByCategory[category];
      
      if (categoryData) {
        const index = categoryData.findIndex(r => r.id === id);
        if (index !== -1) {
          categoryData[index] = { ...categoryData[index], ...data };
          state.lastUpdated = Date.now();
        }
      }
    },
    
    // Add a new recipient to the store (for optimistic updates)
    addRecipientToStore: (state, action) => {
      const { category, data } = action.payload;
      
      if (!state.dataByCategory[category]) {
        state.dataByCategory[category] = [];
      }
      
      state.dataByCategory[category].unshift(data);
      state.lastUpdated = Date.now();
    },
    
    // Remove a recipient from the store (for optimistic updates)
    removeRecipientFromStore: (state, action) => {
      const { category, id } = action.payload;
      const categoryData = state.dataByCategory[category];
      
      if (categoryData) {
        state.dataByCategory[category] = categoryData.filter(r => r.id !== id);
        state.lastUpdated = Date.now();
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Load past recipients by category
      .addCase(loadPastRecipientsByCategory.pending, (state, action) => {
        const category = action.meta.arg.category;
        state.loadingByCategory[category] = true;
        delete state.errorsByCategory[category];
      })
      .addCase(loadPastRecipientsByCategory.fulfilled, (state, action) => {
        const { category, data } = action.payload;
        state.loadingByCategory[category] = false;
        state.dataByCategory[category] = data;
        state.lastUpdated = Date.now();
      })
      .addCase(loadPastRecipientsByCategory.rejected, (state, action) => {
        const { category, error } = action.payload;
        state.loadingByCategory[category] = false;
        state.errorsByCategory[category] = error;
      })
      
      // Update past recipient
      .addCase(updatePastRecipient.pending, (state) => {
        state.isUpdating = true;
      })
      .addCase(updatePastRecipient.fulfilled, (state) => {
        state.isUpdating = false;
        state.lastUpdated = Date.now();
      })
      .addCase(updatePastRecipient.rejected, (state) => {
        state.isUpdating = false;
      })
      
      // Create past recipient
      .addCase(createPastRecipient.pending, (state) => {
        state.isCreating = true;
      })
      .addCase(createPastRecipient.fulfilled, (state) => {
        state.isCreating = false;
        state.lastUpdated = Date.now();
      })
      .addCase(createPastRecipient.rejected, (state) => {
        state.isCreating = false;
      })
      
      // Delete past recipient
      .addCase(deletePastRecipient.pending, (state) => {
        state.isDeleting = true;
      })
      .addCase(deletePastRecipient.fulfilled, (state) => {
        state.isDeleting = false;
        state.lastUpdated = Date.now();
      })
      .addCase(deletePastRecipient.rejected, (state) => {
        state.isDeleting = false;
      });
  }
});

export const {
  clearCategoryData,
  clearAllData,
  updateRecipientInStore,
  addRecipientToStore,
  removeRecipientFromStore
} = pastRecipientsSlice.actions;

// Selectors
export const selectPastRecipientsByCategory = (state, category) => 
  state.pastRecipients.dataByCategory[category] || [];

export const selectPastRecipientsLoading = (state, category) => 
  state.pastRecipients.loadingByCategory[category] || false;

export const selectPastRecipientsError = (state, category) => 
  state.pastRecipients.errorsByCategory[category] || null;

export const selectPastRecipientsLastUpdated = (state) => 
  state.pastRecipients.lastUpdated;

export const selectIsUpdating = (state) => state.pastRecipients.isUpdating;
export const selectIsCreating = (state) => state.pastRecipients.isCreating;
export const selectIsDeleting = (state) => state.pastRecipients.isDeleting;

export default pastRecipientsSlice.reducer;