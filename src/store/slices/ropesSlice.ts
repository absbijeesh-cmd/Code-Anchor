import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { ItemStatus, RopeProduct } from "@/types";

interface RopesState {
  items: RopeProduct[];
  dataSource: "mongodb" | "memory" | null;
  loading: boolean;
  error: string | null;
}

const initialState: RopesState = {
  items: [],
  dataSource: null,
  loading: false,
  error: null,
};

export const fetchRopes = createAsyncThunk(
  "ropes/fetchAll",
  async (status: ItemStatus | "all" = "all", { rejectWithValue }) => {
    const res = await fetch(`/api/ropes?status=${status}`, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) return rejectWithValue(data.error || "Failed to load ropes");
    return data as { items: RopeProduct[]; source: "mongodb" | "memory" };
  }
);

export const createRopeThunk = createAsyncThunk(
  "ropes/create",
  async (payload: Partial<RopeProduct>, { rejectWithValue }) => {
    const res = await fetch("/api/ropes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return rejectWithValue(data.error || "Failed to create rope");
    return data.item as RopeProduct;
  }
);

export const updateRopeThunk = createAsyncThunk(
  "ropes/update",
  async ({ id, patch }: { id: string; patch: Partial<RopeProduct> }, { rejectWithValue }) => {
    const res = await fetch(`/api/ropes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) return rejectWithValue(data.error || "Failed to update rope");
    return data.item as RopeProduct;
  }
);

const ropesSlice = createSlice({
  name: "ropes",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRopes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRopes.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.dataSource = action.payload.source;
      })
      .addCase(fetchRopes.rejected, (state, action) => {
        state.loading = false;
        state.error = String(action.payload || "Failed to load ropes");
      })
      .addCase(createRopeThunk.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateRopeThunk.fulfilled, (state, action) => {
        const idx = state.items.findIndex((i) => i.id === action.payload.id);
        if (idx >= 0) state.items[idx] = action.payload;
        else state.items.unshift(action.payload);
      });
  },
});

export default ropesSlice.reducer;
