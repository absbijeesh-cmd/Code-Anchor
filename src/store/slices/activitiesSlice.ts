import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { ActivityProduct, ItemStatus } from "@/types";

interface ActivitiesState {
  items: ActivityProduct[];
  dataSource: "mongodb" | "memory" | null;
  loading: boolean;
  error: string | null;
}

const initialState: ActivitiesState = {
  items: [],
  dataSource: null,
  loading: false,
  error: null,
};

export const fetchActivities = createAsyncThunk(
  "activities/fetchAll",
  async (status: ItemStatus | "all" = "all", { rejectWithValue }) => {
    const res = await fetch(`/api/activities?status=${status}`, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) return rejectWithValue(data.error || "Failed to load activities");
    return data as { items: ActivityProduct[]; source: "mongodb" | "memory" };
  }
);

export const createActivityThunk = createAsyncThunk(
  "activities/create",
  async (payload: Partial<ActivityProduct>, { rejectWithValue }) => {
    const res = await fetch("/api/activities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return rejectWithValue(data.error || "Failed to create activity");
    return data.item as ActivityProduct;
  }
);

export const updateActivityThunk = createAsyncThunk(
  "activities/update",
  async ({ id, patch }: { id: string; patch: Partial<ActivityProduct> }, { rejectWithValue }) => {
    const res = await fetch(`/api/activities/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) return rejectWithValue(data.error || "Failed to update activity");
    return data.item as ActivityProduct;
  }
);

const activitiesSlice = createSlice({
  name: "activities",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchActivities.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActivities.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.dataSource = action.payload.source;
      })
      .addCase(fetchActivities.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || "Failed to load activities");
      })
      .addCase(createActivityThunk.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateActivityThunk.fulfilled, (state, action) => {
        const idx = state.items.findIndex((i) => i.id === action.payload.id);
        if (idx >= 0) state.items[idx] = action.payload;
        else state.items.unshift(action.payload);
      });
  },
});

export default activitiesSlice.reducer;
