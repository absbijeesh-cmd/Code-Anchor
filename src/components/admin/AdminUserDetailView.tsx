"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Building2, Edit3, Loader2, Lock, MapPin, ShieldAlert, CheckCircle2 } from "lucide-react";
import { UserAccount } from "@/types";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { updateUserThunk } from "@/store/slices/usersSlice";
import UserFormModal from "./UserFormModal";

export default function AdminUserDetailView({
  id,
  isModal = false,
}: {
  id: string;
  isModal?: boolean;
}) {
  const dispatch = useAppDispatch();
  const storeUser = useAppSelector((s) => s.users.items.find((u) => u.id === id));
  const [user, setUser] = useState<UserAccount | null>(storeUser || null);
  const [loading, setLoading] = useState(!user);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/users/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (active && d.item) setUser(d.item);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-secondary-300">
        <Loader2 className="w-5 h-5 animate-spin" /> Loading user...
      </div>
    );
  }
  if (!user) {
    return <div className="py-16 text-center text-slate-400">User not found.</div>;
  }

  const toggleStatus = async () => {
    const next = user.status === "active" ? "blocked" : "active";
    const res = await dispatch(updateUserThunk({ id: user.id, patch: { status: next } }));
    if (updateUserThunk.fulfilled.match(res)) setUser(res.payload);
  };

  return (
    <div className={`${isModal ? "p-6" : "max-w-4xl mx-auto px-4 pt-28 pb-24"} text-white space-y-6`}>
      {!isModal && (
        <Link href="/admin/users" className="inline-flex items-center gap-2 text-xs text-secondary-300 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Back to Users Table
        </Link>
      )}

      <div className="flex flex-col sm:flex-row gap-6 items-start">
        <div className="relative w-28 h-28 rounded-3xl overflow-hidden border border-secondary-400/40 shrink-0 bg-slate-800">
          <Image src={user.avatar} alt={user.name} fill className="object-cover" />
        </div>

        <div className="flex-1 space-y-4 w-full">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-2xl font-display font-bold">
                {user.firstName} {user.lastName}
              </h2>
              <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                <Lock className="w-3 h-3" /> {user.email} (not editable)
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                user.status === "active"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-red-500/20 text-red-300 border border-red-500/40"
              }`}
            >
              {user.status}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="text-slate-400">First Name</div>
              <div className="font-bold text-white mt-0.5">{user.firstName}</div>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="text-slate-400">Last Name</div>
              <div className="font-bold text-white mt-0.5">{user.lastName}</div>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="text-slate-400">DOB / Age</div>
              <div className="font-bold text-white mt-0.5">{user.dob} ({user.age})</div>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="text-slate-400">Gender</div>
              <div className="font-bold text-white mt-0.5 capitalize">{user.gender}</div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs space-y-1">
            <div className="text-slate-400 font-semibold">Description</div>
            <p className="text-slate-200">{user.description || "No description provided."}</p>
          </div>

          <div className="flex flex-wrap gap-4 text-xs">
            <div className="space-y-1">
              <div className="text-slate-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-secondary-400" /> Locations
              </div>
              <div className="flex flex-wrap gap-1.5">
                {user.locations.length > 0 ? (
                  user.locations.map((loc) => (
                    <span key={loc} className="px-2.5 py-1 rounded-full bg-primary-500/20 text-secondary-200 border border-primary-500/30">
                      {loc}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-500">None</span>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-slate-400 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-secondary-400" /> Company (optional)
              </div>
              <div className="font-semibold text-white">{user.company || "—"}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary-400 text-brand-navy font-bold text-xs"
            >
              <Edit3 className="w-4 h-4" /> Edit User
            </button>
            <button
              type="button"
              onClick={toggleStatus}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border ${
                user.status === "active"
                  ? "bg-red-500/15 border-red-500/40 text-red-300 hover:bg-red-500/25"
                  : "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25"
              }`}
            >
              {user.status === "active" ? (
                <>
                  <ShieldAlert className="w-4 h-4" /> Block User
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Activate User
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <UserFormModal
        open={editOpen}
        initial={user}
        onClose={() => setEditOpen(false)}
        onSubmit={async (values) => {
          const res = await dispatch(
            updateUserThunk({
              id: user.id,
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
          if (updateUserThunk.fulfilled.match(res)) setUser(res.payload);
        }}
      />
    </div>
  );
}
