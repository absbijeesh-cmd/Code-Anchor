import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UserAccount } from "@/types";

interface AuthState {
  user: UserAccount | null;
  initialized: boolean;
  loading: boolean;
  error: string | null;
  loginModalOpen: boolean;
  loginRedirectPath: string | null;
}

const initialState: AuthState = {
  user: null,
  initialized: false,
  loading: false,
  error: null,
  loginModalOpen: false,
  loginRedirectPath: null,
};

export const fetchSession = createAsyncThunk("auth/fetchSession", async () => {
  const res = await fetch("/api/auth/me", { cache: "no-store" });
  const data = await res.json();
  return (data.user as UserAccount | null) || null;
});

export const loginUser = createAsyncThunk(
  "auth/login",
  async (creds: { email: string; password: string }, { rejectWithValue }) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(creds),
    });
    const data = await res.json();
    if (!res.ok) return rejectWithValue(data.error || "Login failed");
    return data.user as UserAccount;
  }
);

export const registerUser = createAsyncThunk(
  "auth/register",
  async (
    payload: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      dob?: string;
      gender?: "male" | "female" | "other";
    },
    { rejectWithValue }
  ) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return rejectWithValue(data.error || "Registration failed");
    return data.user as UserAccount;
  }
);

export const logoutUser = createAsyncThunk("auth/logout", async () => {
  await fetch("/api/auth/logout", { method: "POST" });
  return null;
});

export const updateMyProfile = createAsyncThunk(
  "auth/updateProfile",
  async (patch: Partial<Omit<UserAccount, "email" | "id" | "role" | "status">>, { rejectWithValue }) => {
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) return rejectWithValue(data.error || "Profile update failed");
    return data.user as UserAccount;
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    openLoginModal(state, action: PayloadAction<string | null | undefined>) {
      state.loginModalOpen = true;
      state.loginRedirectPath = action.payload ?? null;
      state.error = null;
    },
    closeLoginModal(state) {
      state.loginModalOpen = false;
      state.loginRedirectPath = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.initialized = true;
      })
      .addCase(fetchSession.rejected, (state) => {
        state.initialized = true;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.loginModalOpen = false;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || "Login failed");
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.loginModalOpen = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || "Registration failed");
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
      })
      .addCase(updateMyProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateMyProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(updateMyProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || "Profile update failed");
      });
  },
});

export const { clearAuthError, openLoginModal, closeLoginModal } = authSlice.actions;
export default authSlice.reducer;
