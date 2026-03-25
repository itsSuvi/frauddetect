"use client";

import React, { useState, useEffect } from "react";
import {
    Link2,
    Shield,
    Clock,
    Hash,
    AlertTriangle,
    CheckCircle2,
    Eye,
    RotateCcw,
    ArrowUpRight,
} from "lucide-react";
import { cn, formatDate, truncateHash } from "@/lib/utils";
import { generateAuditLog, type AuditEntry } from "@/lib/mock-data";

export default function AuditPage() {
    const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
    const [selectedEntry, setSelectedEntry] = useState<AuditEntry | null>(null);
    const [statusFilter, setStatusFilter] = useState<string>("All");

    useEffect(() => {
        setAuditEntries(generateAuditLog());
    }, []);

    const statusStyles: Record<string, string> = {
        Flagged: "bg-red-500/20 text-red-400 border-red-500/30",
        Reviewed: "bg-blue-500/20 text-blue-400 border-blue-500/30",
        Cleared: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
        Escalated: "bg-orange-500/20 text-orange-400 border-orange-500/30",
    };

    const statusIcons: Record<string, React.ReactNode> = {
        Flagged: <AlertTriangle className="w-3 h-3" />,
        Reviewed: <Eye className="w-3 h-3" />,
        Cleared: <CheckCircle2 className="w-3 h-3" />,
        Escalated: <ArrowUpRight className="w-3 h-3" />,
    };

    const filteredEntries =
        statusFilter === "All"
            ? auditEntries
            : auditEntries.filter((e) => e.status === statusFilter);

    const statusCounts = {
        All: auditEntries.length,
        Flagged: auditEntries.filter((e) => e.status === "Flagged").length,
        Reviewed: auditEntries.filter((e) => e.status === "Reviewed").length,
        Cleared: auditEntries.filter((e) => e.status === "Cleared").length,
        Escalated: auditEntries.filter((e) => e.status === "Escalated").length,
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center">
                        <Link2 className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-white">Audit Logs</h1>
                        <p className="text-sm text-slate-400 mt-0.5">
                            Tamper-Proof Blockchain Audit Trail
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <Shield className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs text-emerald-400 font-medium">
                        Blockchain Verified
                    </span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 live-pulse ml-1" />
                </div>
            </div>

            {/* Info banner */}
            <div className="glass-card p-4 border-cyan-500/20">
                <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Shield className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-white">
                            Immutable Audit Record
                        </p>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                            Every action on the platform is cryptographically hashed and chained
                            to the previous entry, creating a tamper-proof record. Each entry
                            contains a SHA-256 hash linked to its predecessor, ensuring complete
                            accountability and traceability.
                        </p>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10 w-fit">
                {(["All", "Flagged", "Reviewed", "Cleared", "Escalated"] as const).map(
                    (status) => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={cn(
                                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5",
                                statusFilter === status
                                    ? "bg-purple-500/20 text-purple-300"
                                    : "text-slate-400 hover:text-slate-300"
                            )}
                        >
                            {status !== "All" && statusIcons[status]}
                            {status}
                            <span className="text-[10px] opacity-60">
                                ({statusCounts[status]})
                            </span>
                        </button>
                    )
                )}
            </div>

            {/* Audit Timeline */}
            <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-[22px] top-0 bottom-0 w-px bg-gradient-to-b from-purple-500/30 via-purple-500/10 to-transparent" />

                <div className="space-y-3">
                    {filteredEntries.map((entry, i) => (
                        <div
                            key={entry.id}
                            className="relative flex gap-4 animate-fade-in"
                            style={{ animationDelay: `${i * 50}ms` }}
                        >
                            {/* Timeline dot */}
                            <div className="relative z-10 flex-shrink-0">
                                <div
                                    className={cn(
                                        "w-[14px] h-[14px] rounded-full border-2 mt-4 ml-[16px]",
                                        entry.status === "Flagged"
                                            ? "bg-red-500/30 border-red-500"
                                            : entry.status === "Escalated"
                                                ? "bg-orange-500/30 border-orange-500"
                                                : entry.status === "Reviewed"
                                                    ? "bg-blue-500/30 border-blue-500"
                                                    : "bg-emerald-500/30 border-emerald-500"
                                    )}
                                />
                            </div>

                            {/* Content Card */}
                            <div
                                className={cn(
                                    "flex-1 glass-card p-4 cursor-pointer",
                                    selectedEntry?.id === entry.id && "border-purple-500/30"
                                )}
                                onClick={() =>
                                    setSelectedEntry(
                                        selectedEntry?.id === entry.id ? null : entry
                                    )
                                }
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span
                                                className={cn(
                                                    "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border",
                                                    statusStyles[entry.status]
                                                )}
                                            >
                                                {statusIcons[entry.status]}
                                                {entry.status}
                                            </span>
                                            <span className="text-[10px] text-slate-500 font-mono">
                                                {entry.id}
                                            </span>
                                        </div>
                                        <p className="text-sm font-medium text-white mt-2">
                                            {entry.event}
                                        </p>
                                        <p className="text-xs text-slate-500 mt-1">{entry.details}</p>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        <p className="text-[10px] text-slate-500 flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {formatDate(entry.timestamp)}
                                        </p>
                                        <p className="text-[10px] text-slate-500 mt-1">{entry.actor}</p>
                                    </div>
                                </div>

                                {/* Expanded details */}
                                {selectedEntry?.id === entry.id && (
                                    <div className="mt-4 pt-4 border-t border-white/5 space-y-3 animate-fade-in">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div className="bg-white/[0.02] rounded-lg p-3 border border-white/5">
                                                <p className="text-[10px] text-slate-500 uppercase tracking-wider flex items-center gap-1 mb-1.5">
                                                    <Hash className="w-3 h-3" />
                                                    Current Hash
                                                </p>
                                                <p className="text-xs font-mono text-cyan-400 break-all">
                                                    {truncateHash(entry.hash)}
                                                </p>
                                            </div>
                                            <div className="bg-white/[0.02] rounded-lg p-3 border border-white/5">
                                                <p className="text-[10px] text-slate-500 uppercase tracking-wider flex items-center gap-1 mb-1.5">
                                                    <Link2 className="w-3 h-3" />
                                                    Previous Hash
                                                </p>
                                                <p className="text-xs font-mono text-purple-400 break-all">
                                                    {truncateHash(entry.previousHash)}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 text-[10px] text-emerald-400 bg-emerald-500/5 rounded-lg p-2 border border-emerald-500/10">
                                            <Shield className="w-3 h-3" />
                                            Integrity verified — Hash chain intact
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {filteredEntries.length === 0 && (
                <div className="py-16 text-center glass-card">
                    <RotateCcw className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                    <p className="text-sm text-slate-500">No audit entries found</p>
                    <p className="text-xs text-slate-600 mt-1">
                        Try changing your filter
                    </p>
                </div>
            )}
        </div>
    );
}
