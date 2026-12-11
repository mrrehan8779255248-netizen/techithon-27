"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Shield, User, LogOut, LayoutDashboard, ArrowRight } from "lucide-react";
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
  { href: "/university", label: "University" },
  { href: "/events", label: "Events" },
  { href: "/games", label: "Games" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/winners", label: "Winners" },
  { href: "/sponsors", label: "Sponsors" },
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
    <header className="sticky top-0 z-50 w-full border-b border-[#E5E7EB] bg-[#FFFFFF]/95 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-[#172554] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#FFFFFF] focus:outline-none"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 sm:gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 group">
          <img
            src="/images/logos/atharva-crest.png"
            alt="Atharva University Logo"
            fetchPriority="high"
            width={38}
            height={38}
            className="size-8 sm:size-9 object-contain transition-transform duration-200 group-hover:scale-[1.03]"
          />
          <span className="hidden sm:block h-6 w-px bg-[#E5E7EB]" aria-hidden="true" />
          <img
            src="/images/logos/techithon-mark.svg"
            alt="TECHITHON'27 Logo"
            fetchPriority="high"
            width={32}
            height={32}
            className="hidden sm:inline-block size-8 rounded-md border border-[#E5E7EB] transition-transform duration-200 group-hover:scale-[1.03]"
          />
          <div className="flex flex-col leading-none">
            <span className="font-heading text-sm sm:text-base font-bold tracking-tight text-[#172554]">
              TECHITHON&apos;27
            </span>
            <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#64748B]">
              Atharva University
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-0.5" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative px-2.5 py-2 text-[13px] font-medium rounded-md transition-colors whitespace-nowrap ${
                  active
                    ? "text-[#172554] font-semibold bg-[#F8FAFC]"
                    : "text-[#64748B] hover:text-[#172554] hover:bg-[#F8FAFC]"
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-2.5 -bottom-[1px] h-0.5 bg-[#2563EB]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/register"
            className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-md bg-gradient-to-r from-[#172554] to-[#2563EB] px-3.5 text-xs font-semibold text-[#FFFFFF] shadow-sm hover:opacity-95 transition"
          >
            Register Now
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 gap-2 border-[#CBD5E1] bg-[#FFFFFF] text-[#172554] hover:bg-[#F8FAFC] cursor-pointer"
                  />
                }
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName || "Profile"}
                    className="size-5 rounded-full object-cover border border-[#CBD5E1]"
                  />
                ) : (
                  <User className="size-4 text-[#172554]" aria-hidden="true" />
                )}
                <span className="hidden md:inline max-w-[120px] truncate text-xs font-medium">
                  {user.fullName || user.email.split("@")[0]}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-56 border-[#E5E7EB] bg-[#FFFFFF] text-[#172554] shadow-md"
              >
                <div className="px-2.5 py-2">
                  <p className="text-xs font-semibold text-[#172554] truncate">
                    {user.fullName || "Participant"}
                  </p>
                  <p className="text-[11px] text-[#64748B] truncate">{user.email}</p>
                  {user.registrationCode && (
                    <p className="mt-1 font-mono text-[11px] font-semibold text-[#172554]">
                      {user.registrationCode}
                    </p>
                  )}
                </div>
                <DropdownMenuSeparator className="bg-[#E5E7EB]" />
                <DropdownMenuItem className="cursor-pointer focus:bg-[#F8FAFC]">
                  <Link href="/dashboard" className="flex w-full items-center gap-2 text-[#172554]">
                    <LayoutDashboard className="size-4 text-[#64748B]" aria-hidden="true" />
                    Participant Dashboard
                  </Link>
                </DropdownMenuItem>
                {user.isAdmin && (
                  <DropdownMenuItem className="cursor-pointer focus:bg-[#F8FAFC]">
                    <Link href="/admin" className="flex w-full items-center gap-2 text-[#172554]">
                      <Shield className="size-4 text-[#172554]" aria-hidden="true" />
                      Admin Dashboard
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator className="bg-[#E5E7EB]" />
                <form action="/auth/signout" method="post" className="w-full">
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                  >
                    <LogOut className="size-3.5" aria-hidden="true" />
                    Sign out
                  </button>
                </form>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 sm:px-3.5 text-xs font-medium text-[#172554] hover:bg-[#F8FAFC] transition"
            >
              <User className="size-3.5 text-[#64748B]" aria-hidden="true" />
              Login
            </Link>
          )}

          {/* Mobile & Tablet Drawer */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="xl:hidden text-[#172554] hover:bg-[#F8FAFC]"
                  aria-label="Open menu"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="border-[#E5E7EB] bg-[#FFFFFF] text-[#172554] w-72 overflow-y-auto"
            >
              <SheetHeader>
                <SheetTitle className="text-left font-heading text-[#172554]">
                  TECHITHON&apos;27
                </SheetTitle>
              </SheetHeader>
              <div className="mt-5 flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                      isActive(link.href)
                        ? "bg-[#172554] text-[#FFFFFF]"
                        : "text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#172554]"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/schedule"
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive("/schedule") ? "page" : undefined}
                  className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                    isActive("/schedule")
                      ? "bg-[#172554] text-[#FFFFFF]"
                      : "text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#172554]"
                  }`}
                >
                  Schedule
                </Link>
                <div className="my-3 h-px bg-[#E5E7EB]" />
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-md bg-[#172554] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF]"
                >
                  Register Now
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                {user ? (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="mt-1 rounded-md border border-[#CBD5E1] px-4 py-2.5 text-center text-sm font-medium text-[#172554]"
                    >
                      Dashboard
                    </Link>
                    {user.isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-md border border-[#172554] bg-[#F8FAFC] px-4 py-2.5 text-center text-sm font-medium text-[#172554]"
                      >
                        Admin Panel
                      </Link>
                    )}
                  </>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="mt-1 rounded-md border border-[#CBD5E1] px-4 py-2.5 text-center text-sm font-medium text-[#172554]"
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
