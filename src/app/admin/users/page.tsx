"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  Plus,
  MoreVertical,
  Edit3,
  Eye,
  ShieldAlert,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import { UserAccount } from "@/types";
import { elasticMatchScore } from "@/lib/pricing";
import { useAppDispatch, useAppSelector } from "@/store/store";
import {
  createUserThunk,
  fetchUsersThunk,
  updateUserThunk,
} from "@/store/slices/usersSlice";
import UserFormModal from "@/components/admin/UserFormModal";

type UserSort = "name-asc" | "name-desc" | "age-asc" | "age-desc";

export default function AdminUsersPage() {
  const dispatch = useAppDispatch();
  const { items } = useAppSelector((s) => s.users);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<UserSort>("name-asc");
  const [genderFilter, setGenderFilter] = useState<"all" | "male" | "female">("all");
  const [minAge, setMinAge] = useState<string>("");
  const [maxAge, setMaxAge] = useState<string>("");
  const [dobFrom, setDobFrom] = useState<string>("");
  const [dobTo, setDobTo] = useState<string>("");

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<UserAccount | null>(null);

  useEffect(() => {
    dispatch(fetchUsersThunk());
  }, [dispatch]);

  const filtered = useMemo(() => {
    return items
      .filter((u) => {
        const s = elasticMatchScore(searchQuery, [
          u.name,
          u.firstName,
          u.lastName,
          u.email,
          u.company,
          ...u.locations,
        ]);
        if (s <= 0) return false;
        if (genderFilter !== "all" && u.gender !== genderFilter) return false;
        if (minAge !== "" && u.age < Number(minAge)) return false;
        if (maxAge !== "" && u.age > Number(maxAge)) return false;
        if (dobFrom && u.dob < dobFrom) return false;
        if (dobTo && u.dob > dobTo) return false;
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "name-desc":
            return b.name.localeCompare(a.name);
          case "age-asc":
            return a.age - b.age;
          case "age-desc":
            return b.age - a.age;
          default:
            return a.name.localeCompare(b.name);
        }
      });
  }, [items, searchQuery, sortBy, genderFilter, minAge, maxAge, dobFrom, dobTo]);

  const resetFilters = () => {
    setSearchQuery("");
    setGenderFilter("all");
    setMinAge("");
    setMaxAge("");
    setDobFrom("");
    setDobTo("");
    setSortBy("name-asc");
  };

  return (
    <div className="min-h-screen bg-brand-navy text-white pt-28 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-amber-300 uppercase tracking-widest mb-1">
              Admin Console
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-extrabold">Manage Users</h1>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-secondary-400 hover:bg-secondary-300 text-brand-navy font-extrabold text-xs shadow-lg"
          >
            <Plus className="w-4 h-4" /> Create User (Formik)
          </button>
        </div>

        {/* Elastic Search, Sort & Filters */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-white/10 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Elastic search (name, email, company, location)..."
                className="w-full bg-slate-950 border border-white/15 rounded-xl pl-10 pr-3 py-2.5 text-sm text-white"
              />
            </div>
            <div className="md:col-span-4">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as UserSort)}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white"
              >
                <option value="name-asc">Sort: Name (Ascending A–Z)</option>
                <option value="name-desc">Sort: Name (Descending Z–A)</option>
                <option value="age-asc">Sort: Age (Ascending)</option>
                <option value="age-desc">Sort: Age (Descending)</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value as typeof genderFilter)}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2.5 text-sm text-white"
              >
                <option value="all">Gender: All</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs items-end">
            <div>
              <label className="block text-slate-400 mb-1">Min Age</label>
              <input
                type="number"
                value={minAge}
                onChange={(e) => setMinAge(e.target.value)}
                placeholder="e.g. 20"
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Max Age</label>
              <input
                type="number"
                value={maxAge}
                onChange={(e) => setMaxAge(e.target.value)}
                placeholder="e.g. 50"
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">DOB From</label>
              <input
                type="date"
                value={dobFrom}
                onChange={(e) => setDobFrom(e.target.value)}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">DOB To</label>
              <input
                type="date"
                value={dobTo}
                onChange={(e) => setDobTo(e.target.value)}
                className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-secondary-300 font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>

        {/* Users Table */}
        <div className="rounded-3xl bg-slate-900/90 border border-white/10 shadow-xl overflow-visible">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-brand-navy/80 border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400 font-mono">
                  <th className="py-3.5 px-5">Name</th>
                  <th className="py-3.5 px-4">DOB</th>
                  <th className="py-3.5 px-4">Age</th>
                  <th className="py-3.5 px-4">Email ID</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      No users match the current filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((user) => (
                    <tr key={user.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="py-3.5 px-5">
                        <Link href={`/admin/users/${user.id}`} className="flex items-center gap-3 group">
                          <div className="relative w-9 h-9 rounded-full overflow-hidden border border-white/15 shrink-0">
                            <Image src={user.avatar} alt={user.name} fill className="object-cover" />
                          </div>
                          <div>
                            <div className="font-bold text-white group-hover:text-secondary-300">
                              {user.name}
                            </div>
                            <div className="text-[11px] text-slate-400 capitalize">
                              {user.gender} • {user.role}
                            </div>
                          </div>
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-300">{user.dob}</td>
                      <td className="py-3.5 px-4 font-mono text-xs text-white font-bold">{user.age}</td>
                      <td className="py-3.5 px-4 text-xs text-slate-300">{user.email}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                            user.status === "active"
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              : "bg-red-500/20 text-red-300 border border-red-500/30"
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="relative inline-block text-left">
                          <button
                            type="button"
                            onClick={() => setOpenMenuId(openMenuId === user.id ? null : user.id)}
                            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300"
                            aria-label="User actions"
                          >
                            <MoreVertical className="w-5 h-5" />
                          </button>

                          {openMenuId === user.id && (
                            <div className="absolute right-0 mt-1 w-44 rounded-2xl bg-slate-950 border border-secondary-400/30 shadow-2xl py-1.5 z-30 text-xs">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditing(user);
                                  setFormOpen(true);
                                  setOpenMenuId(null);
                                }}
                                className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/10 text-slate-200"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-secondary-400" /> Edit
                              </button>
                              <Link
                                href={`/admin/users/${user.id}`}
                                onClick={() => setOpenMenuId(null)}
                                className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/10 text-slate-200"
                              >
                                <Eye className="w-3.5 h-3.5 text-secondary-400" /> View Detail
                              </Link>
                              <button
                                type="button"
                                onClick={() => {
                                  dispatch(
                                    updateUserThunk({
                                      id: user.id,
                                      patch: {
                                        status: user.status === "active" ? "blocked" : "active",
                                      },
                                    })
                                  );
                                  setOpenMenuId(null);
                                }}
                                className={`w-full flex items-center gap-2 px-3 py-2 hover:bg-white/10 ${
                                  user.status === "active" ? "text-red-300" : "text-emerald-300"
                                }`}
                              >
                                {user.status === "active" ? (
                                  <>
                                    <ShieldAlert className="w-3.5 h-3.5" /> Block User
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Activate User
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <UserFormModal
        open={formOpen}
        initial={editing}
        onClose={() => setFormOpen(false)}
        onSubmit={async (values) => {
          if (editing) {
            await dispatch(
              updateUserThunk({
                id: editing.id,
                patch: {
                  firstName: values.firstName,
                  lastName: values.lastName,
                  dob: values.dob,
                  gender: values.gender,
                  description: values.description,
                  locations: values.locations,
                  company: values.company,
                  role: values.role,
                  status: values.status,
                  avatar: values.avatar,
                },
              })
            );
          } else {
            await dispatch(
              createUserThunk({
                firstName: values.firstName,
                lastName: values.lastName,
                email: values.email || "",
                dob: values.dob,
                gender: values.gender,
                description: values.description,
                locations: values.locations,
                company: values.company,
                role: values.role,
                status: values.status,
              })
            );
          }
        }}
      />
    </div>
  );
}
