"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  Gauge,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Info,
  ShoppingCart,
  ShoppingBag,
  CheckCircle2,
  RotateCcw,
  Plus,
  MoreVertical,
  Edit3,
  Eye,
  RefreshCw,
  Shield,
} from "lucide-react";
import { ItemStatus, ROPE_CATEGORIES, ROPE_COLORS, RopeProduct } from "@/types";
import { elasticMatchScore, getColorHex } from "@/lib/pricing";
import { formatCurrency } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/store";
import {
  createRopeThunk,
  fetchRopes,
  updateRopeThunk,
} from "@/store/slices/ropesSlice";
import { addToCart } from "@/store/slices/cartSlice";
import RopeFormModal from "@/components/admin/RopeFormModal";

type RopeSortOption =
  | "featured"
  | "name-asc"
  | "name-desc"
  | "price-asc"
  | "price-desc"
  | "gauge-asc"
  | "gauge-desc"
  | "quality";

export default function RopesPage() {
  const dispatch = useAppDispatch();
  const { items, loading } = useAppSelector((s) => s.ropes);
  const { user } = useAppSelector((s) => s.auth);
  const isAdmin = user?.role === "admin";

  const [activeTab, setActiveTab] = useState<ItemStatus>("active");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedColor, setSelectedColor] = useState("All");
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [sortBy, setSortBy] = useState<RopeSortOption>("featured");
  const [currentPage, setCurrentPage] = useState(1);
  const [addedId, setAddedId] = useState<string | null>(null);

  // Admin controls state
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRope, setEditingRope] = useState<RopeProduct | null>(null);
  const [adminToast, setAdminToast] = useState<string | null>(null);

  const itemsPerPage = 6;

  useEffect(() => {
    dispatch(fetchRopes(isAdmin ? "all" : "active"));
  }, [dispatch, isAdmin]);

  useEffect(() => {
    if (!openMenuId) return;
    const close = () => setOpenMenuId(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [openMenuId]);

  const showToast = (msg: string) => {
    setAdminToast(msg);
    setTimeout(() => setAdminToast(null), 2600);
  };

  const tabCounts = useMemo(() => {
    return {
      active: items.filter((r) => r.status === "active").length,
      archive: items.filter((r) => r.status === "archive").length,
      upcoming: items.filter((r) => r.status === "upcoming").length,
    };
  }, [items]);

  const visibleByStatus = useMemo(
    () => items.filter((r) => r.status === (isAdmin ? activeTab : "active")),
    [items, isAdmin, activeTab]
  );

  const filteredRopes = useMemo(() => {
    const scored = visibleByStatus
      .map((rope) => {
        const score = elasticMatchScore(searchQuery, [
          rope.name,
          rope.shortDescription,
          rope.description,
          rope.material,
          rope.category,
          rope.gauge,
          rope.quality,
          ...rope.colors,
          ...rope.recommendedFor,
        ]);
        return { rope, score };
      })
      .filter(({ rope, score }) => {
        if (score <= 0) return false;
        if (selectedCategory !== "All" && rope.category !== selectedCategory) return false;
        if (
          selectedColor !== "All" &&
          !rope.colors.some((c) => c.toLowerCase() === selectedColor.toLowerCase())
        ) {
          return false;
        }
        if (rope.offerPrice > maxPrice) return false;
        return true;
      });

    const qualityOrder: Record<string, number> = { A: 1, B: 2, C: 3 };

    scored.sort((a, b) => {
      if (searchQuery.trim() && b.score !== a.score) return b.score - a.score;
      switch (sortBy) {
        case "name-asc":
          return a.rope.name.localeCompare(b.rope.name);
        case "name-desc":
          return b.rope.name.localeCompare(a.rope.name);
        case "price-asc":
          return a.rope.offerPrice - b.rope.offerPrice;
        case "price-desc":
          return b.rope.offerPrice - a.rope.offerPrice;
        case "gauge-asc":
          return a.rope.gauge - b.rope.gauge;
        case "gauge-desc":
          return b.rope.gauge - a.rope.gauge;
        case "quality":
          return (qualityOrder[a.rope.quality] || 9) - (qualityOrder[b.rope.quality] || 9);
        default:
          return (b.rope.featured ? 1 : 0) - (a.rope.featured ? 1 : 0);
      }
    });

    return scored.map((s) => s.rope);
  }, [visibleByStatus, searchQuery, selectedCategory, selectedColor, maxPrice, sortBy]);

  const totalPages = Math.ceil(filteredRopes.length / itemsPerPage) || 1;
  const paginatedRopes = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredRopes.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredRopes, currentPage]);

  const handleReset = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedColor("All");
    setMaxPrice(500);
    setSortBy("featured");
    setCurrentPage(1);
  };

  const handleStatusChange = async (rope: RopeProduct, status: ItemStatus) => {
    const res = await dispatch(updateRopeThunk({ id: rope.id, patch: { status } }));
    setOpenMenuId(null);
    if (updateRopeThunk.fulfilled.match(res)) {
      showToast(`"${rope.name}" moved to ${status}.`);
    } else {
      showToast(String(res.payload || "Failed to update status."));
    }
  };

  return (
    <div className="min-h-screen bg-brand-navy text-white pt-28 pb-24">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-secondary-400/20 text-secondary-300 border border-secondary-400/30">
              <Sparkles className="w-3.5 h-3.5 text-secondary-400" />
              <span>Complete Technical Rope Inventory</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-display font-extrabold tracking-tight">
              ENGINEERED ROPES &amp;{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary-300 to-primary-300">
                GAUGE SYSTEMS
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300">
              Elastic search, sort by letter, price, gauge or quality grade (A/B/C), and filter by price, category,
              or sheath color.
            </p>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-bold">
                <Shield className="w-3.5 h-3.5" />
                Admin Permissions Active
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditingRope(null);
                  setFormOpen(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-secondary-400 hover:bg-secondary-300 text-brand-navy font-extrabold text-xs shadow-lg transition-all"
              >
                <Plus className="w-4 h-4" />
                Add New Rope
              </button>
            </div>
          )}
        </div>

        {/* Admin Status Tabs */}
        {isAdmin && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              {(["active", "archive", "upcoming"] as ItemStatus[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab);
                    setCurrentPage(1);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all flex items-center gap-2 ${
                    activeTab === tab
                      ? "bg-secondary-400 text-brand-navy shadow-md"
                      : "bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  <span>{tab}</span>
                  <span className="px-1.5 py-0.5 rounded-full bg-black/20 text-[10px] font-mono">
                    {tabCounts[tab]}
                  </span>
                </button>
              ))}
            </div>
            <Link
              href="/admin/ropes"
              className="text-xs font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4"
            >
              Open Full Admin Ropes Console
            </Link>
          </div>
        )}

        {adminToast && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{adminToast}</span>
          </div>
        )}

        {/* Elastic Search, Sort & Filter Toolbar */}
        <div className="mt-6 p-5 rounded-3xl bg-slate-900/90 border border-secondary-400/30 backdrop-blur-xl shadow-2xl space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Elastic search (e.g. 'statc 10.2', 'arbor', 'orange')..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-slate-950/80 border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-secondary-400/50"
              />
            </div>

            <div className="md:col-span-4">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as RopeSortOption)}
                className="w-full bg-slate-950/80 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-secondary-400/50 cursor-pointer"
              >
                <option value="featured" className="bg-slate-900">Sort: Featured</option>
                <option value="name-asc" className="bg-slate-900">Letter: A → Z</option>
                <option value="name-desc" className="bg-slate-900">Letter: Z → A</option>
                <option value="price-asc" className="bg-slate-900">Price: Low to High</option>
                <option value="price-desc" className="bg-slate-900">Price: High to Low</option>
                <option value="gauge-asc" className="bg-slate-900">Gauge: Thin to Thick</option>
                <option value="gauge-desc" className="bg-slate-900">Gauge: Thick to Thin</option>
                <option value="quality" className="bg-slate-900">Quality: Grade A → B → C</option>
              </select>
            </div>

            <div className="md:col-span-3 flex flex-col justify-center bg-slate-950/80 border border-white/10 rounded-2xl px-4 py-2">
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-slate-400">Max Price</span>
                <span className="font-mono font-bold text-secondary-300">{formatCurrency(maxPrice)}</span>
              </div>
              <input
                type="range"
                min={50}
                max={500}
                step={10}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="w-full h-1.5 bg-slate-800 rounded-lg accent-secondary-400 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1 border-t border-white/10">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              <span className="text-xs text-slate-400 font-semibold mr-1 shrink-0">Category:</span>
              {["All", ...ROPE_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? "bg-secondary-400 text-brand-navy font-bold shadow-md"
                      : "bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              <span className="text-xs text-slate-400 font-semibold shrink-0">Color:</span>
              <button
                type="button"
                onClick={() => {
                  setSelectedColor("All");
                  setCurrentPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                  selectedColor === "All"
                    ? "bg-secondary-400 text-brand-navy border-secondary-300"
                    : "bg-white/5 text-slate-300 border-white/10"
                }`}
              >
                All
              </button>
              {ROPE_COLORS.map((col) => (
                <button
                  key={col.name}
                  type="button"
                  title={col.name}
                  onClick={() => {
                    setSelectedColor(col.name);
                    setCurrentPage(1);
                  }}
                  className={`w-6 h-6 rounded-full border-2 transition-transform shrink-0 ${
                    selectedColor === col.name
                      ? "border-secondary-400 scale-110 ring-2 ring-secondary-400/50"
                      : "border-white/30 hover:scale-105"
                  }`}
                  style={{ backgroundColor: col.hex }}
                  aria-label={`Filter by ${col.name}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-6">
          <div>
            Showing <strong className="text-white">{paginatedRopes.length}</strong> of{" "}
            <strong className="text-secondary-300">{filteredRopes.length}</strong>{" "}
            {isAdmin ? activeTab : "certified"} ropes
          </div>
          {(searchQuery || selectedCategory !== "All" || selectedColor !== "All" || maxPrice < 500) && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-secondary-300 hover:text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Filters
            </button>
          )}
        </div>

        {loading && visibleByStatus.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-96 rounded-3xl bg-slate-900/60 border border-white/10 animate-pulse" />
            ))}
          </div>
        ) : paginatedRopes.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-white/10 p-8">
            <Info className="w-10 h-10 text-secondary-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white">No matching ropes found</h3>
            <p className="text-xs text-slate-400 mt-1">Adjust search keywords, price, category, or color.</p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-secondary-400 text-brand-navy"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {paginatedRopes.map((rope) => (
              <div
                key={rope.id}
                className="group relative rounded-3xl bg-slate-900/90 border border-white/10 hover:border-secondary-400/50 p-5 shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col justify-between backdrop-blur-md"
              >
                <div>
                  <Link
                    href={`/ropes/${rope.id}`}
                    className="block relative aspect-[16/10] w-full rounded-2xl overflow-hidden mb-4 border border-white/10"
                  >
                    <Image
                      src={rope.image}
                      alt={rope.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-brand-navy/90 text-secondary-300 border border-secondary-400/40 text-xs font-mono font-bold flex items-center gap-1.5">
                      <Gauge className="w-3.5 h-3.5 text-secondary-400" />
                      <span>{rope.gauge} mm Ø</span>
                    </div>
                    <div className="absolute top-3 right-3 flex gap-1.5">
                      {isAdmin && rope.status !== "active" && (
                        <span className="px-2 py-1 rounded-lg bg-amber-500/90 text-slate-950 text-[10px] font-black uppercase">
                          {rope.status}
                        </span>
                      )}
                      <span className="px-2 py-1 rounded-lg bg-black/65 text-[10px] font-bold text-white border border-white/15">
                        Grade {rope.quality}
                      </span>
                      <span className="px-2 py-1 rounded-lg bg-emerald-500 text-slate-950 text-[10px] font-black">
                        -{rope.discountPercent}%
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-white">
                      <span className="font-semibold text-secondary-200">{rope.category}</span>
                      <div className="flex items-center gap-1">
                        {rope.colors.map((c) => (
                          <span
                            key={c}
                            title={c}
                            className="w-3.5 h-3.5 rounded-full border border-white/60"
                            style={{ backgroundColor: getColorHex(c) }}
                          />
                        ))}
                      </div>
                    </div>
                  </Link>

                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/ropes/${rope.id}`} className="flex-1 min-w-0">
                      <h3 className="text-lg font-display font-bold text-white group-hover:text-secondary-300 transition-colors leading-snug">
                        {rope.name}
                      </h3>
                    </Link>

                    {/* Admin 3-Dot Menu */}
                    {isAdmin && (
                      <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => setOpenMenuId(openMenuId === rope.id ? null : rope.id)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-amber-500/20 text-amber-300 border border-white/10"
                          aria-label="Admin rope actions"
                          title="Admin actions"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {openMenuId === rope.id && (
                          <div className="absolute right-0 mt-1 w-44 rounded-2xl bg-slate-950 border border-secondary-400/30 shadow-2xl py-1.5 z-30 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingRope(rope);
                                setFormOpen(true);
                                setOpenMenuId(null);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/10 text-amber-300 font-semibold"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Edit Rope
                            </button>
                            <Link
                              href={`/ropes/${rope.id}`}
                              onClick={() => setOpenMenuId(null)}
                              className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/10 text-slate-200"
                            >
                              <Eye className="w-3.5 h-3.5 text-secondary-400" /> View Detail
                            </Link>
                            <div className="border-t border-white/10 my-1 pt-1 px-3 text-[10px] text-slate-500 uppercase font-mono">
                              Change Status
                            </div>
                            {(["active", "upcoming", "archive"] as ItemStatus[]).map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => handleStatusChange(rope, st)}
                                className={`w-full flex items-center gap-2 px-3 py-1.5 hover:bg-white/10 capitalize ${
                                  rope.status === st ? "text-secondary-300 font-bold" : "text-slate-300"
                                }`}
                              >
                                <RefreshCw className="w-3 h-3" /> {st}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                    {rope.shortDescription}
                  </p>

                  <div className="mt-4 p-3 rounded-2xl bg-slate-950/70 border border-white/10 space-y-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-black text-secondary-400 font-display">
                          {formatCurrency(rope.offerPrice)}
                        </span>
                        <span className="text-xs text-slate-500 line-through">
                          {formatCurrency(rope.mrpPrice)}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">
                        /{rope.baseLength}m
                      </span>
                    </div>
                    <div className="text-[11px] text-emerald-400 font-semibold">
                      Discount: {formatCurrency(rope.discountPrice)} off ({rope.discountPercent}%)
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 pt-3 flex items-center gap-2 border-t border-white/10">
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRope(rope);
                        setFormOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 transition-all"
                      title="Edit rope"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span className="hidden sm:inline">Edit</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      dispatch(
                        addToCart({
                          itemType: "rope",
                          id: rope.id,
                          name: rope.name,
                          image: rope.image,
                          color: rope.colors[0] || "Arctic Blue",
                          gauge: rope.gauge,
                          length: rope.baseLength,
                          mrpPrice: rope.mrpPrice,
                          offerPrice: rope.offerPrice,
                        })
                      );
                      setAddedId(rope.id);
                      setTimeout(() => setAddedId(null), 1600);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 border border-white/15 text-white transition-all"
                    title="Add to Cart"
                    aria-label="Add to Cart"
                  >
                    {addedId === rope.id ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <ShoppingCart className="w-4 h-4 text-secondary-400" />
                    )}
                    <span className="hidden sm:inline">{addedId === rope.id ? "Added" : "Cart"}</span>
                  </button>

                  <Link
                    href={`/ropes/${rope.id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-primary-500 to-secondary-400 text-brand-navy shadow-md hover:opacity-95 transition-all"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Buy / Customize</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="p-2 rounded-xl bg-white/5 border border-white/10 disabled:opacity-30"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`w-9 h-9 rounded-xl text-xs font-bold ${
                  currentPage === i + 1
                    ? "bg-secondary-400 text-brand-navy"
                    : "bg-white/5 text-slate-300 border border-white/10"
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="p-2 rounded-xl bg-white/5 border border-white/10 disabled:opacity-30"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Admin Formik Create/Edit Rope Modal */}
      {isAdmin && (
        <RopeFormModal
          open={formOpen}
          initial={editingRope}
          onClose={() => setFormOpen(false)}
          onSubmit={async (values) => {
            if (editingRope) {
              const res = await dispatch(updateRopeThunk({ id: editingRope.id, patch: values }));
              if (updateRopeThunk.fulfilled.match(res)) {
                showToast(`Updated "${res.payload.name}".`);
              } else {
                showToast(String(res.payload || "Failed to update rope."));
              }
            } else {
              const res = await dispatch(createRopeThunk(values));
              if (createRopeThunk.fulfilled.match(res)) {
                setActiveTab(res.payload.status);
                showToast(`Created "${res.payload.name}".`);
              } else {
                showToast(String(res.payload || "Failed to create rope."));
              }
            }
          }}
        />
      )}
    </div>
  );
}
