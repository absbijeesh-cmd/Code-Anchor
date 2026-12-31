"use client";

import React, { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "@/store/store";
import { fetchSession } from "@/store/slices/authSlice";
import { hydrateCart } from "@/store/slices/cartSlice";

function Bootstrapper({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    store.dispatch(fetchSession());
    try {
      const saved = localStorage.getItem("codeanchor_cart");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) store.dispatch(hydrateCart(parsed));
      }
    } catch {
      // ignore corrupted cart cache
    }
  }, []);

  return <>{children}</>;
}

export default function ReduxProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <Bootstrapper>{children}</Bootstrapper>
    </Provider>
  );
}
