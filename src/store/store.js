import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import pastRecipientsReducer from './slices/pastRecipientsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    pastRecipients: pastRecipientsReducer,
  },
});
