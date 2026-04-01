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

interface AuditBlock {
    id: number;
    transaction_id: string;
    dna_code: string;
    risk_score: number;
    current_hash: string;
    previous_hash: string;
    timestamp: string;
}

export default function AuditPage() {
    const [blocks, setBlocks] = useState<AuditBlock[]>([]);
    const [selectedBlock, setSelectedBlock] = useState<AuditBlock | null>(null);
    const [statusFilter, setStatusFilter] = useState<string>("All");
    
    const [verifyStatus, setVerifyStatus] = useState<"idle" | "verifying" | "verified" | "tampered">("idle");
    const [verifyMessage, setVerifyMessage] = useState<string | null>(null);

    const fetchChain = async () => {
        try {
            const res = await fetch("http://localhost:8000/audit/chain");
            if (res.ok) setBlocks(await res.json());
        } catch (e) {
            console.error(e);
        }
    };

    const runVerification = async () => {
        setVerifyStatus("verifying");
        try {
            const res = await fetch("http://localhost:8000/audit/verify");
            const data = await res.json();
            if (data.status === "Verified") {
                setVerifyStatus("verified");
                setVerifyMessage(data.message);
            } else {
                setVerifyStatus("tampered");
                setVerifyMessage(data.message);
            }
        } catch (e) {
            console.error(e);
            setVerifyStatus("idle");
        }
    };

    useEffect(() => {
        fetchChain();
        const interval = setInterval(fetchChain, 5000);
        return () => clearInterval(interval);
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

    const filteredBlocks =
        statusFilter === "All"
            ? blocks
            : blocks.filter((b) => {
                if (statusFilter === "Flagged" && b.risk_score >= 80) return true;
                if (statusFilter === "Reviewed" && b.risk_score >= 50 && b.risk_score < 80) return true;
                if (statusFilter === "Cleared" && b.risk_score < 50) return true;
                return false;
            });

    const statusCounts = {
        All: blocks.length,
        Flagged: blocks.filter((b) => b.risk_score >= 80).length,
        Reviewed: blocks.filter((b) => b.risk_score >= 50 && b.risk_score < 80).length,
        Cleared: blocks.filter((b) => b.risk_score < 50).length,
        Escalated: 0, // Not explicitly tracked in simple ledger
    };
    
    // Helper to get mapped status
    const getBlockStatus = (risk: number) => {
        if (risk >= 80) return "Flagged";
        if (risk >= 50) return "Reviewed";
        return "Cleared";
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
                        <h1 className="text-2xl font-bold text-white">Trust Layer</h1>
                        <p className="text-sm text-slate-400 mt-0.5">
                            Tamper-Proof Audit Blockchain
                        </p>
                    </div>
                </div>
                
                <button 
                    onClick={runVerification}
                    disabled={verifyStatus === "verifying"}
                    className={cn(
                        "flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-300",
                        verifyStatus === "verifying" ? "bg-purple-500/20 text-purple-400 border border-purple-500/30" :
                        verifyStatus === "verified" ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30" :
                        verifyStatus === "tampered" ? "bg-red-500/20 text-red-500 border border-red-500/30 live-pulse box-shadow-red" :
                        "bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10"
                    )}
                >
                    <Shield className="w-4 h-4" />
                    <span className="text-xs">
                        {verifyStatus === "verifying" ? "Recalculating Hashes..." : 
                         verifyStatus === "verified" ? "Chain Integrity Verified" :
                         verifyStatus === "tampered" ? "Tampering Detected!" :
                         "Verify Chain"}
                    </span>
                    {verifyStatus === "verified" && <span className="w-2 h-2 rounded-full bg-emerald-400 ml-1" />}
                </button>
            </div>
            
            {verifyMessage && (
                <div className={cn(
                    "glass-card p-3 animate-fade-in flex items-center gap-3",
                    verifyStatus === "verified" ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-400" :
                    "border-red-500/50 bg-red-500/10 text-red-500"
                )}>
                    {verifyStatus === "verified" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                    <p className="text-xs font-semibold">{verifyMessage}</p>
                </div>
            )}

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
                    {filteredBlocks.map((block, i) => {
                        const bStatus = getBlockStatus(block.risk_score);
                        return (
                        <div
                            key={block.id}
                            className="relative flex gap-4 animate-fade-in"
                            style={{ animationDelay: `${i * 50}ms` }}
                        >
                            {/* Timeline dot */}
                            <div className="relative z-10 flex-shrink-0">
                                <div
                                    className={cn(
                                        "w-[14px] h-[14px] rounded-full border-2 mt-4 ml-[16px]",
                                        bStatus === "Flagged"
                                            ? "bg-red-500/30 border-red-500"
                                            : bStatus === "Reviewed"
                                                    ? "bg-blue-500/30 border-blue-500"
                                                    : "bg-emerald-500/30 border-emerald-500"
                                    )}
                                />
                            </div>

                            {/* Content Card */}
                            <div
                                className={cn(
                                    "flex-1 glass-card p-4 cursor-pointer",
                                    selectedBlock?.id === block.id && "border-purple-500/30"
                                )}
                                onClick={() =>
                                    setSelectedBlock(
                                        selectedBlock?.id === block.id ? null : block
                                    )
                                }
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span
                                                className={cn(
                                                    "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border",
                                                    statusStyles[bStatus]
                                                )}
                                            >
                                                {statusIcons[bStatus]}
                                                {bStatus}
                                            </span>
                                            <span className="text-[10px] text-slate-500 font-mono font-bold">
                                                BLOCK #{block.id}
                                            </span>
                                        </div>
                                        <p className="text-sm font-medium text-white mt-2">
                                            Forensic Record: {block.transaction_id}
                                        </p>
                                        <p className="text-xs text-slate-400 mt-1">
                                            Risk Score: <span className="font-bold text-white">{block.risk_score}</span> | DNA Code: <span className="font-mono text-xs">{block.dna_code}</span>
                                        </p>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        <p className="text-[10px] text-slate-500 flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {formatDate(block.timestamp)}
                                        </p>
                                        <p className="text-[10px] font-mono text-cyan-400 mt-1">{truncateHash(block.current_hash)}</p>
                                    </div>
                                </div>

                                {/* Expanded details */}
                                {selectedBlock?.id === block.id && (
                                    <div className="mt-4 pt-4 border-t border-white/5 space-y-3 animate-fade-in">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div className="bg-white/[0.02] rounded-lg p-3 border border-white/5 group hover:border-cyan-500/30 transition-colors">
                                                <p className="text-[10px] text-slate-500 uppercase tracking-wider flex items-center gap-1 mb-1.5">
                                                    <Hash className="w-3 h-3" />
                                                    Current Block Hash
                                                </p>
                                                <p className="text-xs font-mono text-cyan-400 break-all select-all">
                                                    {block.current_hash}
                                                </p>
                                            </div>
                                            <div className="bg-white/[0.02] rounded-lg p-3 border border-white/5 group hover:border-purple-500/30 transition-colors">
                                                <p className="text-[10px] text-slate-500 uppercase tracking-wider flex items-center gap-1 mb-1.5">
                                                    <Link2 className="w-3 h-3" />
                                                    Previous Block Hash
                                                </p>
                                                <p className="text-xs font-mono text-purple-400 break-all select-all">
                                                    {block.previous_hash}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 text-[10px] text-emerald-400 bg-emerald-500/5 rounded-lg p-2 border border-emerald-500/10">
                                            <Shield className="w-3 h-3" />
                                            Mathematically unalterable record stored via SHA-256
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                        );
                    })}
                </div>
            </div>

            {filteredBlocks.length === 0 && (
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
