"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    ArrowLeftRight,
    Share2,
    ScrollText,
    Shield,
    Menu,
    X,
    Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
    {
        label: "Dashboard",
        href: "/",
        icon: LayoutDashboard,
    },
    {
        label: "Transactions",
        href: "/transactions",
        icon: ArrowLeftRight,
    },
    {
        label: "Network Graph",
        href: "/network",
        icon: Share2,
    },
    {
        label: "Convex Audit Logs",
        href: "/audit",
        icon: ScrollText,
    },
];

export default function Sidebar() {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    const SidebarContent = () => (
        <div className="flex flex-col h-full">
            {/* Brand */}
            <div className="p-6 border-b border-purple-500/10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center glow-purple">
                        <Shield className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                            SentinelQ
                        </h1>
                        <p className="text-[10px] text-slate-500 tracking-widest uppercase">
                            AI Detection Platform
                        </p>
                    </div>
                </div>
            </div>

            {/* Live Status */}
            <div className="px-5 py-4">
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <Activity className="w-3.5 h-3.5 text-emerald-400 live-pulse" />
                    <span className="text-xs text-emerald-400 font-medium">Powered by Convex</span>
                    <span className="ml-auto w-2 h-2 rounded-full bg-emerald-400 live-pulse" />
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 space-y-1">
                <p className="px-3 mb-3 text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
                    Navigation
                </p>
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                                isActive
                                    ? "nav-link-active text-purple-300 rounded-l-none"
                                    : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                            )}
                        >
                            <item.icon
                                className={cn(
                                    "w-[18px] h-[18px]",
                                    isActive ? "text-purple-400" : "text-slate-500"
                                )}
                            />
                            {item.label}
                            {isActive && (
                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-purple-400" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="p-4 mx-3 mb-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/10">
                <p className="text-xs font-medium text-slate-300">Team Sapphire</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Cognitive Chaos 2026</p>
                <p className="text-[10px] text-slate-500">v1.0.0 — Prototype</p>
            </div>
        </div>
    );

    return (
        <>
            {/* Mobile toggle button */}
            <button
                className="sidebar-mobile-toggle fixed top-4 left-4 z-50 p-2 rounded-lg glass"
                onClick={() => setMobileOpen(!mobileOpen)}
            >
                {mobileOpen ? (
                    <X className="w-5 h-5 text-slate-300" />
                ) : (
                    <Menu className="w-5 h-5 text-slate-300" />
                )}
            </button>

            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Mobile sidebar */}
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-50 w-64 glass md:hidden transform transition-transform duration-300",
                    mobileOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <SidebarContent />
            </aside>

            {/* Desktop sidebar */}
            <aside className="sidebar-desktop fixed inset-y-0 left-0 w-64 glass border-r border-purple-500/10 z-30">
                <SidebarContent />
            </aside>
        </>
    );
}
