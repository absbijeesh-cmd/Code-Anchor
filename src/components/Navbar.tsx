"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Anchor,
  Menu,
  X,
  ChevronRight,
  User,
  LogIn,
  LogOut,
  Shield,
  ShoppingBag,
  Settings,
  ArrowLeftRight,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { logoutUser } from "@/store/slices/authSlice";
import { setCartDrawerOpen } from "@/store/slices/cartSlice";
import { calculateProfileCompletion } from "@/lib/pricing";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);
  const cartItems = useAppSelector((s) => s.cart.items);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isAdminRoute = pathname.startsWith("/admin");

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const navLinks = isAdminRoute
    ? [
        { name: "Home", href: "/admin" },
        { name: "Ropes", href: "/admin/ropes" },
        { name: "Activities", href: "/admin/activities" },
        { name: "Users", href: "/admin/users" },
      ]
    : [
        { name: "Home", href: "/" },
        { name: "Ropes", href: "/ropes" },
        { name: "Activities", href: "/activities" },
      ];

  const isActive = (path: string) => {
    if (path === "/" && pathname === "/") return true;
    if (path === "/admin" && pathname === "/admin") return true;
    if (path !== "/" && path !== "/admin" && pathname.startsWith(path)) return true;
    return false;
  };

  const completion = user ? calculateProfileCompletion(user) : 0;
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completion / 100) * circumference;

  const totalCartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    setProfileOpen(false);
    router.push("/");
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-brand-navy/95 backdrop-blur-md border-b border-secondary/20 shadow-lg py-2.5"
          : "bg-brand-navy/80 backdrop-blur-sm border-b border-white/10 py-4"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* 1. Logo + 2. Name */}
          <Link
            href={isAdminRoute ? "/admin" : "/"}
            className="flex items-center gap-3 group focus:outline-none shrink-0"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-400 p-0.5 shadow-md shadow-primary-500/30 group-hover:shadow-secondary/50 transition-all duration-300">
              <div className="w-full h-full bg-brand-navy rounded-[10px] flex items-center justify-center">
                <Anchor className="w-6 h-6 text-secondary-400 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-display font-extrabold text-xl tracking-wider text-white flex items-center gap-1.5">
                CODE<span className="text-secondary-400">ANCHOR</span>
                {isAdminRoute && (
                  <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 ml-1">
                    Admin
                  </span>
                )}
              </span>
              <span className="text-[10px] uppercase tracking-widest text-secondary-300 font-medium">
                {isAdminRoute ? "Management Console" : "High-Tensile Rope Works"}
              </span>
            </div>
          </Link>

          {/* 3. Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-white/5 border border-white/10 rounded-full px-3 py-1.5 backdrop-blur-md">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`relative px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                    active
                      ? "text-brand-navy bg-secondary-400 shadow-md shadow-secondary-400/20"
                      : "text-slate-200 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions: Admin Quick Pill + Cart + 4. Profile Icon with Completion Ring */}
          <div className="flex items-center gap-3 shrink-0">
            {user?.role === "admin" && !isAdminRoute && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 border border-amber-400/40 transition-colors"
                title="Open Admin Console (Ropes, Activities, Users)"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Panel</span>
              </Link>
            )}
            {isAdminRoute ? (
              <Link
                href="/"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-secondary-300 border border-white/10 transition-colors"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Storefront</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => dispatch(setCartDrawerOpen(true))}
                className="relative p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 hover:text-white transition-colors"
                aria-label="Open shopping cart"
              >
                <ShoppingBag className="w-5 h-5" />
                {totalCartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-secondary-400 text-brand-navy text-[10px] font-black flex items-center justify-center shadow-md">
                    {totalCartCount}
                  </span>
                )}
              </button>
            )}

            {/* Profile Icon with SVG completion ring */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                className="relative flex items-center justify-center w-12 h-12 rounded-full focus:outline-none group"
                aria-label="Account menu"
                title={user ? `${user.name} (${completion}% profile complete)` : "Account / Login"}
              >
                <svg
                  className="absolute inset-0 w-12 h-12 -rotate-90"
                  viewBox="0 0 48 48"
                >
                  <circle
                    cx="24"
                    cy="24"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="3"
                  />
                  {user && (
                    <circle
                      cx="24"
                      cy="24"
                      r={radius}
                      fill="none"
                      stroke={completion >= 80 ? "#34D399" : "#9ECEE1"}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      className="transition-all duration-500"
                    />
                  )}
                </svg>

                <div className="relative w-9 h-9 rounded-full overflow-hidden bg-slate-800 border border-white/15 flex items-center justify-center group-hover:scale-105 transition-transform">
                  {user?.avatar ? (
                    <Image
                      src={user.avatar}
                      alt={user.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <User className="w-5 h-5 text-secondary-300" />
                  )}
                </div>

                {user && (
                  <span className="absolute -bottom-1 px-1.5 py-0.2 rounded-full bg-brand-navy border border-secondary-400/50 text-[9px] font-mono font-bold text-secondary-300">
                    {completion}%
                  </span>
                )}
              </button>

              {/* Profile Dropdown Menu */}
              {profileOpen && (
                <div className="absolute right-0 mt-3 w-64 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-secondary-400/30 shadow-2xl overflow-hidden py-2 z-50">
                  {!user ? (
                    <div className="p-2 space-y-1">
                      <div className="px-3 py-2 text-xs text-slate-400">
                        Not signed in. Sign in to buy custom ropes or manage your profile.
                      </div>
                      <Link
                        href="/login"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-bold bg-secondary-400 text-brand-navy hover:bg-secondary-300 transition-colors"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>Login</span>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <div className="px-4 py-3 border-b border-white/10">
                        <div className="text-sm font-bold text-white truncate">{user.name}</div>
                        <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
                        <div className="mt-2 flex items-center justify-between text-[10px]">
                          <span className="text-secondary-300 font-semibold">Profile Completion</span>
                          <span className="font-mono text-emerald-400 font-bold">{completion}%</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-secondary-400 to-emerald-400 transition-all duration-500"
                            style={{ width: `${completion}%` }}
                          />
                        </div>
                      </div>

                      <div className="p-1.5 space-y-0.5">
                        <Link
                          href="/profile"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-200 hover:text-white hover:bg-white/10 transition-colors"
                        >
                          <Settings className="w-4 h-4 text-secondary-400" />
                          <span>View &amp; Edit Profile</span>
                        </Link>

                        {user.role === "admin" && (
                          <Link
                            href="/admin"
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-amber-300 hover:text-amber-200 hover:bg-amber-500/10 transition-colors"
                          >
                            <Shield className="w-4 h-4" />
                            <span>Admin Dashboard</span>
                          </Link>
                        )}

                        {isAdminRoute && (
                          <Link
                            href="/"
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-secondary-300 hover:bg-white/10 transition-colors"
                          >
                            <ArrowLeftRight className="w-4 h-4" />
                            <span>Back to User Site</span>
                          </Link>
                        )}

                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-red-300 hover:text-red-200 hover:bg-red-500/10 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <div className="flex md:hidden items-center">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                type="button"
                className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-brand-navy/95 backdrop-blur-xl border-b border-secondary/20 px-4 pt-4 pb-6 space-y-2">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium transition-all ${
                  active
                    ? "bg-secondary-400 text-brand-navy font-bold"
                    : "text-slate-200 hover:bg-white/10"
                }`}
              >
                <span>{link.name}</span>
                <ChevronRight className="w-4 h-4 opacity-70" />
              </Link>
            );
          })}
          {user?.role === "admin" && !isAdminRoute && (
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium text-amber-300 bg-amber-500/10 border border-amber-500/30"
            >
              <span>Admin Dashboard</span>
              <Shield className="w-4 h-4" />
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
