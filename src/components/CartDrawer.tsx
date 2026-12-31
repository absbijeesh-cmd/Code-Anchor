"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { X, ShoppingBag, Plus, Minus, Trash2, CheckCircle2, ArrowRight } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/store";
import {
  clearCart,
  removeFromCart,
  setCartDrawerOpen,
  updateCartQuantity,
} from "@/store/slices/cartSlice";
import { formatCurrency } from "@/lib/utils";
import { getColorHex } from "@/lib/pricing";

export default function CartDrawer() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { items, drawerOpen } = useAppSelector((s) => s.cart);
  const { user } = useAppSelector((s) => s.auth);
  const [checkedOut, setCheckedOut] = useState(false);

  if (!drawerOpen) return null;

  const totalMrp = items.reduce((acc, i) => acc + i.mrpPrice * i.quantity, 0);
  const totalOffer = items.reduce((acc, i) => acc + i.offerPrice * i.quantity, 0);
  const totalSavings = Math.max(0, totalMrp - totalOffer);

  const handleCheckout = () => {
    if (!user) {
      dispatch(setCartDrawerOpen(false));
      router.push("/login");
      return;
    }
    setCheckedOut(true);
    setTimeout(() => {
      dispatch(clearCart());
      setCheckedOut(false);
      dispatch(setCartDrawerOpen(false));
    }, 2200);
  };

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/60 backdrop-blur-sm flex justify-end"
      onClick={() => dispatch(setCartDrawerOpen(false))}
    >
      <div
        className="w-full max-w-md bg-slate-900 border-l border-secondary-400/25 h-full flex flex-col shadow-2xl text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-brand-navy border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-secondary-400" />
            <h2 className="font-display font-bold text-lg">Your Rope Cart</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-secondary-400/20 text-secondary-300 font-mono">
              {items.reduce((a, b) => a + b.quantity, 0)}
            </span>
          </div>
          <button
            onClick={() => dispatch(setCartDrawerOpen(false))}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {checkedOut ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-16">
              <CheckCircle2 className="w-14 h-14 text-emerald-400" />
              <h3 className="text-xl font-bold">Order Confirmed!</h3>
              <p className="text-xs text-slate-300 max-w-xs">
                Thank you, {user?.firstName}. Our technical desk will dispatch your custom-cut CodeAnchor order shortly.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-16 text-slate-400">
              <ShoppingBag className="w-12 h-12 opacity-40" />
              <p className="text-sm font-medium text-white">Your cart is empty</p>
              <p className="text-xs max-w-xs">Add ropes or activity rigging bundles to calculate custom lengths and savings.</p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="flex gap-3 p-3.5 rounded-2xl bg-slate-950/70 border border-white/10"
              >
                <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-white/10">
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-white leading-snug line-clamp-2">{item.name}</h4>
                    <button
                      onClick={() => dispatch(removeFromCart(item.key))}
                      className="text-slate-500 hover:text-red-400 p-0.5 shrink-0"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                    <span>{item.gauge}mm</span>
                    <span>•</span>
                    <span>{item.length}m</span>
                    <span className="inline-flex items-center gap-1">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/30"
                        style={{ backgroundColor: getColorHex(item.color) }}
                      />
                      {item.color}
                    </span>
                    {item.area && (
                      <>
                        <span>•</span>
                        <span>{item.area}</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-1.5">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm font-black text-secondary-400">
                        {formatCurrency(item.offerPrice * item.quantity)}
                      </span>
                      <span className="text-[10px] text-slate-500 line-through">
                        {formatCurrency(item.mrpPrice * item.quantity)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 bg-white/5 rounded-lg border border-white/10 p-0.5">
                      <button
                        onClick={() => dispatch(updateCartQuantity({ key: item.key, delta: -1 }))}
                        className="p-1 hover:bg-white/10 rounded"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 text-xs font-mono font-bold">{item.quantity}</span>
                      <button
                        onClick={() => dispatch(updateCartQuantity({ key: item.key, delta: 1 }))}
                        className="p-1 hover:bg-white/10 rounded"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && !checkedOut && (
          <div className="p-5 bg-brand-navy border-t border-white/10 space-y-3">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Total MRP</span>
                <span className="line-through">{formatCurrency(totalMrp)}</span>
              </div>
              <div className="flex justify-between text-emerald-400 font-semibold">
                <span>Total Discount Savings</span>
                <span>-{formatCurrency(totalSavings)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-white pt-2 border-t border-white/10">
                <span>Offer Total</span>
                <span className="text-secondary-400">{formatCurrency(totalOffer)}</span>
              </div>
            </div>
            <button
              onClick={handleCheckout}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-secondary-400 text-brand-navy font-extrabold text-sm shadow-lg hover:opacity-95"
            >
              <span>{user ? "Complete Order" : "Login to Checkout"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
