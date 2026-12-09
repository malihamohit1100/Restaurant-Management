import { createSlice } from '@reduxjs/toolkit';

const saved = (() => {
  try {
    return JSON.parse(localStorage.getItem('rms_auth') || 'null');
  } catch {
    return null;
  }
})();

const authSlice = createSlice({
  name: 'auth',

  initialState: {
    access: saved?.access || null,
    refresh: saved?.refresh || null,
    user: saved?.user || null,
  },

  reducers: {
    setCredentials(state, action) {
      state.access = action.payload.access;
      state.refresh = action.payload.refresh;
      state.user = action.payload.user;

      localStorage.setItem(
        'rms_auth',
        JSON.stringify(action.payload)
      );
    },

    setUser(state, action) {
      state.user = action.payload;

      localStorage.setItem(
        'rms_auth',
        JSON.stringify({
          access: state.access,
          refresh: state.refresh,
          user: state.user,
        })
      );
    },

    clearCredentials(state) {
      state.access = null;
      state.refresh = null;
      state.user = null;

      localStorage.removeItem('rms_auth');
    },
  },
});

export const {
  setCredentials,
  setUser,
  clearCredentials,
} = authSlice.actions;

export default authSlice.reducer;