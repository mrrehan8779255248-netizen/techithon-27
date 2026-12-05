"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Shield, Sparkles, User, LogOut, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AppRole } from "@/lib/auth/session";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/events", label: "Events" },
  { href: "/games", label: "Games" },
  { href: "/schedule", label: "Schedule" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/winners", label: "Winners" },
  { href: "/contact", label: "Contact" },
];

export interface NavUserSummary {
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  registrationCode: string | null;
  isAdmin: boolean;
  roles: AppRole[];
}

export function Navbar({ user }: { user: NavUserSummary | null }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#040814]/80 backdrop-blur-xl">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-cyan-500 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-slate-950 focus:outline-none"
      >
        Skip to main content
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          <img
            src="/images/logos/techithon-mark.svg"
            alt="TECHITHON'27 Logo"
            fetchPriority="high"
            width={36}
            height={36}
            className="size-9 rounded-lg transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex flex-col leading-none">
            <span className="font-heading text-base font-bold tracking-tight text-white">
              TECHITHON<span className="text-cyan-400">&apos;27</span>
            </span>
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-slate-400">
              Atharva University
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  active
                    ? "text-cyan-300 bg-cyan-500/10"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-3 -bottom-[1px] h-0.5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/register"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-cyan-500/20 hover:opacity-95 transition"
          >
            <Sparkles className="size-3.5" />
            Register Now
          </Link>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 gap-2 border-white/15 bg-slate-900/70 text-slate-200 hover:border-cyan-400/40 hover:text-white cursor-pointer"
                  />
                }
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName || "Profile"}
                    className="size-5 rounded-full object-cover"
                  />
                ) : (
                  <User className="size-4 text-cyan-400" />
                )}
                <span className="hidden md:inline max-w-[120px] truncate text-xs">
                  {user.fullName || user.email.split("@")[0]}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-56 border-white/15 bg-[#091124] text-slate-100"
              >
                <div className="px-2.5 py-2">
                  <p className="text-xs font-semibold text-white truncate">
                    {user.fullName || "Participant"}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                  {user.registrationCode && (
                    <p className="mt-1 font-mono text-[11px] text-cyan-400">
                      {user.registrationCode}
                    </p>
                  )}
                </div>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem className="cursor-pointer">
                  <Link href="/dashboard" className="flex w-full items-center gap-2">
                    <LayoutDashboard className="size-4 text-cyan-400" />
                    Participant Dashboard
                  </Link>
                </DropdownMenuItem>
                {user.isAdmin && (
                  <DropdownMenuItem className="cursor-pointer">
                    <Link href="/admin" className="flex w-full items-center gap-2">
                      <Shield className="size-4 text-violet-400" />
                      Admin Dashboard
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator className="bg-white/10" />
                <form action="/auth/signout" method="post" className="w-full">
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-red-300 hover:bg-red-500/10 cursor-pointer"
                  >
                    <LogOut className="size-3.5" />
                    Sign out
                  </button>
                </form>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/40 hover:text-white transition"
            >
              <User className="size-3.5 text-cyan-400" />
              Login
            </Link>
          )}

          {/* Mobile Drawer */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden text-slate-200 hover:bg-white/10"
                  aria-label="Open menu"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="border-white/10 bg-[#060d1e] text-slate-100 w-72">
              <SheetHeader>
                <SheetTitle className="text-left font-heading text-white">
                  TECHITHON<span className="text-cyan-400">&apos;27</span>
                </SheetTitle>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-1.5">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      isActive(link.href)
                        ? "bg-cyan-500/15 text-cyan-300"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="my-3 h-px bg-white/10" />
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <Sparkles className="size-4" />
                  Register Now
                </Link>
                {user ? (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="mt-1 rounded-lg border border-white/15 px-4 py-2.5 text-center text-sm text-slate-200"
                    >
                      Dashboard
                    </Link>
                    {user.isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-4 py-2.5 text-center text-sm text-violet-200"
                      >
                        Admin Panel
                      </Link>
                    )}
                  </>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="mt-1 rounded-lg border border-white/15 px-4 py-2.5 text-center text-sm text-slate-200"
                  >
                    Sign in with Google
                  </Link>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
