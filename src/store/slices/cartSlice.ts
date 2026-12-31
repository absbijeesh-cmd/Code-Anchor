import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { CartItem } from "@/types";

interface CartState {
  items: CartItem[];
  drawerOpen: boolean;
}

const initialState: CartState = {
  items: [],
  drawerOpen: false,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    hydrateCart(state, action: PayloadAction<CartItem[]>) {
      state.items = action.payload;
    },
    addToCart(state, action: PayloadAction<Omit<CartItem, "key" | "quantity"> & { quantity?: number }>) {
      const p = action.payload;
      const key = `${p.itemType}:${p.id}:${p.gauge}:${p.length}:${p.color}:${p.area || ""}`;
      const existing = state.items.find((i) => i.key === key);
      if (existing) {
        existing.quantity += p.quantity ?? 1;
      } else {
        state.items.push({ ...p, key, quantity: p.quantity ?? 1 });
      }
      if (typeof window !== "undefined") {
        localStorage.setItem("codeanchor_cart", JSON.stringify(state.items));
      }
    },
    updateCartQuantity(state, action: PayloadAction<{ key: string; delta: number }>) {
      const item = state.items.find((i) => i.key === action.payload.key);
      if (!item) return;
      item.quantity += action.payload.delta;
      if (item.quantity <= 0) {
        state.items = state.items.filter((i) => i.key !== action.payload.key);
      }
      if (typeof window !== "undefined") {
        localStorage.setItem("codeanchor_cart", JSON.stringify(state.items));
      }
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.key !== action.payload);
      if (typeof window !== "undefined") {
        localStorage.setItem("codeanchor_cart", JSON.stringify(state.items));
      }
    },
    clearCart(state) {
      state.items = [];
      if (typeof window !== "undefined") {
        localStorage.removeItem("codeanchor_cart");
      }
    },
    setCartDrawerOpen(state, action: PayloadAction<boolean>) {
      state.drawerOpen = action.payload;
    },
  },
});

export const {
  hydrateCart,
  addToCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  setCartDrawerOpen,
} = cartSlice.actions;
export default cartSlice.reducer;
