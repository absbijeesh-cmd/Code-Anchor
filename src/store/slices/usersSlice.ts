import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { UserAccount } from "@/types";

interface UsersState {
  items: UserAccount[];
  dataSource: "mongodb" | "memory" | null;
  loading: boolean;
  error: string | null;
}

const initialState: UsersState = {
  items: [],
  dataSource: null,
  loading: false,
  error: null,
};

export const fetchUsersThunk = createAsyncThunk(
  "users/fetchAll",
  async (_, { rejectWithValue }) => {
    const res = await fetch("/api/users", { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) return rejectWithValue(data.error || "Failed to load users");
    return data as { items: UserAccount[]; source: "mongodb" | "memory" };
  }
);

export const createUserThunk = createAsyncThunk(
  "users/create",
  async (
    payload: {
      firstName: string;
      lastName: string;
      email: string;
      password?: string;
      dob?: string;
      gender?: "male" | "female" | "other";
      description?: string;
      locations?: string[];
      company?: string;
      role?: "user" | "admin";
      status?: "active" | "blocked";
    },
    { rejectWithValue }
  ) => {
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return rejectWithValue(data.error || "Failed to create user");
    return data.item as UserAccount;
  }
);

export const updateUserThunk = createAsyncThunk(
  "users/update",
  async (
    { id, patch }: { id: string; patch: Partial<Omit<UserAccount, "email" | "id">> },
    { rejectWithValue }
  ) => {
    const res = await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) return rejectWithValue(data.error || "Failed to update user");
    return data.item as UserAccount;
  }
);

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsersThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsersThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.dataSource = action.payload.source;
      })
      .addCase(fetchUsersThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || "Failed to load users");
      })
      .addCase(createUserThunk.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateUserThunk.fulfilled, (state, action) => {
        const idx = state.items.findIndex((i) => i.id === action.payload.id);
        if (idx >= 0) state.items[idx] = action.payload;
        else state.items.unshift(action.payload);
      });
  },
});

export default usersSlice.reducer;
