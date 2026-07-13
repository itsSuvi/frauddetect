"use client";

import React, { useState, useEffect } from "react";
import {
    AlertTriangle,
    Brain,
    ChevronRight,
    Link2,
    Shield,
    Sparkles,
    X,
} from "lucide-react";
import { cn, getRiskBgColor, getRiskColor, formatCurrency } from "@/lib/utils";
import type { Transaction } from "@/lib/mock-data";

import FraudDNAVisualizer from "./fraud-dna-visualizer";

interface FraudDetailsPanelProps {
    transaction: Transaction | null;
    onClose: () => void;
}

export default function FraudDetailsPanel({
    transaction,
    onClose,
}: FraudDetailsPanelProps) {
    const [typedExplanation, setTypedExplanation] = useState("");
    const [typedAction, setTypedAction] = useState("");
    const [isTypingExplanation, setIsTypingExplanation] = useState(true);
    const [isTypingAction, setIsTypingAction] = useState(false);

    useEffect(() => {
        if (!transaction) return;

        setTypedExplanation("");
        setTypedAction("");
        setIsTypingExplanation(true);
        setIsTypingAction(false);

        const explanation = transaction.aiExplanation;
        let i = 0;
        const typeExplanation = setInterval(() => {
            if (i < explanation.length) {
                setTypedExplanation(explanation.slice(0, i + 1));
                i++;
            } else {
                clearInterval(typeExplanation);
                setIsTypingExplanation(false);
                setIsTypingAction(true);

                // Start typing action
                const action = transaction.suggestedAction;
                let j = 0;
                const typeAction = setInterval(() => {
                    if (j < action.length) {
                        setTypedAction(action.slice(0, j + 1));
                        j++;
                    } else {
                        clearInterval(typeAction);
                        setIsTypingAction(false);
                    }
                }, 12);
            }
        }, 12);

        return () => clearInterval(typeExplanation);
    }, [transaction]);

    if (!transaction) return null;

    const riskBreakdown = [
        { label: "Pattern Analysis", score: Math.min(100, transaction.riskScore + 5), weight: 0.35 },
        { label: "Network Graph", score: Math.min(100, transaction.riskScore - 8), weight: 0.25 },
        { label: "Behavioral Model", score: Math.min(100, transaction.riskScore + 2), weight: 0.2 },
        { label: "Velocity Check", score: Math.min(100, transaction.riskScore - 3), weight: 0.2 },
    ];

    const connectedAccounts = [
        { name: transaction.sender, account: transaction.senderAccount, role: "Sender", risk: transaction.riskScore },
        { name: transaction.receiver, account: transaction.receiverAccount, role: "Receiver", risk: Math.max(0, transaction.riskScore - 10) },
        { name: "George Park", account: "ACC-1007", role: "2nd Degree", risk: Math.floor(Math.random() * 40) + 30 },
        { name: "Hannah Lee", account: "ACC-1008", role: "3rd Degree", risk: Math.floor(Math.random() * 30) + 10 },
    ];

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Panel */}
            <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg glass border-l border-purple-500/10 overflow-y-auto panel-slide">
                {/* Header */}
                <div className="sticky top-0 z-10 glass border-b border-purple-500/10 p-5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-500/20 to-orange-500/20 flex items-center justify-center">
                                <Shield className="w-4 h-4 text-red-400" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-white">Fraud Analysis</h2>
                                <p className="text-xs text-slate-500">{transaction.id}</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-lg hover:bg-white/5 transition-colors"
                        >
                            <X className="w-4 h-4 text-slate-400" />
                        </button>
                    </div>
                </div>

                <div className="p-5 space-y-5">
                    {/* Overall Risk Score */}
                    <div className="text-center py-6">
                        <div className="relative inline-flex items-center justify-center w-28 h-28">
                            <svg className="w-28 h-28 transform -rotate-90">
                                <circle
                                    cx="56"
                                    cy="56"
                                    r="48"
                                    fill="none"
                                    stroke="rgba(139,92,246,0.1)"
                                    strokeWidth="8"
                                />
                                <circle
                                    cx="56"
                                    cy="56"
                                    r="48"
                                    fill="none"
                                    stroke={
                                        transaction.riskScore >= 70
                                            ? "#ef4444"
                                            : transaction.riskScore >= 40
                                                ? "#f59e0b"
                                                : "#10b981"
                                    }
                                    strokeWidth="8"
                                    strokeLinecap="round"
                                    strokeDasharray={`${(transaction.riskScore / 100) * 302} 302`}
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span
                                    className={cn(
                                        "text-3xl font-bold",
                                        getRiskColor(transaction.riskScore)
                                    )}
                                >
                                    {transaction.riskScore}
                                </span>
                                <span className="text-[10px] text-slate-500">RISK SCORE</span>
                            </div>
                        </div>
                        <div className="mt-3">
                            <span
                                className={cn(
                                    "inline-flex px-3 py-1 rounded-full text-xs font-semibold border",
                                    getRiskBgColor(transaction.riskScore)
                                )}
                            >
                                {transaction.status}
                            </span>
                        </div>
                        {transaction.datasetMatch && (
                            <div className="mt-2">
                                <span className={cn(
                                    "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                                    transaction.datasetMatch.includes("Cleared")
                                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                        : transaction.datasetMatch === "PaySim Dataset"
                                            ? "bg-purple-500/10 border-purple-500/20 text-purple-400"
                                            : "bg-blue-500/10 border-blue-500/20 text-blue-400"
                                )}>
                                    <Sparkles className="w-3 h-3" />
                                    Source: {transaction.datasetMatch}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Financial Context (PaySim Data) */}
                    {(transaction.oldbalanceOrg !== undefined || transaction.type) && (
                        <div className="glass-card p-4 border-blue-500/10">
                             <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-4">
                                <Shield className="w-4 h-4 text-blue-400" />
                                Financial Investigation Context
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-slate-400">Transaction Type</span>
                                    {transaction.type && (
                                        <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 font-bold uppercase">
                                            {transaction.type}
                                        </span>
                                    )}
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5 text-center">
                                        <p className="text-[10px] text-slate-500 uppercase mb-1">Balance Before</p>
                                        <p className="text-sm font-mono text-white">
                                            {formatCurrency(transaction.oldbalanceOrg || 0)}
                                        </p>
                                    </div>
                                    <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5 text-center">
                                        <p className="text-[10px] text-slate-500 uppercase mb-1">Balance After</p>
                                        <p className={`text-sm font-mono ${transaction.newbalanceOrig === 0 ? "text-red-400 font-bold" : "text-white"}`}>
                                            {formatCurrency(transaction.newbalanceOrig || 0)}
                                        </p>
                                    </div>
                                </div>
                                {transaction.newbalanceOrig === 0 && transaction.amount > 0 && (
                                    <div className="flex items-center gap-2 text-[10px] text-red-400 font-medium bg-red-400/5 p-2 rounded border border-red-400/20">
                                        <AlertTriangle className="w-3 h-3" />
                                        <span>Critical Evidence: Account wiped to zero after transaction.</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Fraud DNA Fingerprint Section */}
                    {transaction.fraudDNA && (
                        <div className="panel-slide">
                            <FraudDNAVisualizer dna={transaction.fraudDNA} />
                        </div>
                    )}

                    {/* Risk Score Breakdown */}
                    <div className="glass-card p-4">
                        <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-4">
                            <Brain className="w-4 h-4 text-purple-400" />
                            Risk Score Breakdown
                        </h3>
                        <div className="space-y-3">
                            {riskBreakdown.map((item) => (
                                <div key={item.label}>
                                    <div className="flex items-center justify-between text-xs mb-1">
                                        <span className="text-slate-400">{item.label}</span>
                                        <span className="text-slate-300 font-medium">
                                            {item.score} <span className="text-slate-500">({(item.weight * 100)}%)</span>
                                        </span>
                                    </div>
                                    <div className="w-full h-1.5 rounded-full bg-white/5">
                                        <div
                                            className={cn(
                                                "h-full rounded-full transition-all duration-1000",
                                                item.score >= 70
                                                    ? "bg-gradient-to-r from-red-500 to-orange-500"
                                                    : item.score >= 40
                                                        ? "bg-gradient-to-r from-yellow-500 to-amber-500"
                                                        : "bg-gradient-to-r from-emerald-500 to-green-500"
                                            )}
                                            style={{ width: `${item.score}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Flag Reasons */}
                    {transaction.flagReasons.length > 0 && (
                        <div className="glass-card p-4">
                            <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
                                <AlertTriangle className="w-4 h-4 text-yellow-400" />
                                Flag Reasons
                            </h3>
                            <div className="space-y-2">
                                {transaction.flagReasons.map((reason, i) => (
                                    <div
                                        key={i}
                                        className="flex items-start gap-2 text-xs text-slate-300 bg-white/[0.02] rounded-lg p-2.5 border border-white/5"
                                    >
                                        <ChevronRight className="w-3 h-3 text-red-400 mt-0.5 flex-shrink-0" />
                                        {reason}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* AI Explanation */}
                    <div className="glass-card p-4 border-purple-500/20">
                        <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
                            <Sparkles className="w-4 h-4 text-purple-400" />
                            AI Investigation Assistant
                        </h3>

                        <div className="space-y-3">
                            {/* Why flagged */}
                            <div className="bg-purple-500/5 rounded-xl p-3 border border-purple-500/10">
                                <p className="text-[10px] font-semibold text-purple-400 uppercase tracking-wider mb-2">
                                    Why is this flagged?
                                </p>
                                <p className="text-xs text-slate-300 leading-relaxed">
                                    {typedExplanation}
                                    {isTypingExplanation && (
                                        <span className="typing-cursor" />
                                    )}
                                </p>
                            </div>

                            {/* Suggested action */}
                            <div className="bg-blue-500/5 rounded-xl p-3 border border-blue-500/10">
                                <p className="text-[10px] font-semibold text-blue-400 uppercase tracking-wider mb-2">
                                    Suggested Action
                                </p>
                                <p className="text-xs text-slate-300 leading-relaxed">
                                    {typedAction || (isTypingExplanation ? "" : "...")}
                                    {isTypingAction && <span className="typing-cursor" />}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Connected Accounts */}
                    <div className="glass-card p-4">
                        <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
                            <Link2 className="w-4 h-4 text-cyan-400" />
                            Connected Accounts
                        </h3>
                        <div className="space-y-2">
                            {connectedAccounts.map((acc) => (
                                <div
                                    key={acc.account}
                                    className="flex items-center justify-between p-2.5 rounded-lg bg-white/[0.02] border border-white/5"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                                            <span className="text-xs font-bold text-purple-300">
                                                {acc.name.charAt(0)}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="text-xs font-medium text-white">{acc.name}</p>
                                            <p className="text-[10px] text-slate-500">
                                                {acc.account} • {acc.role}
                                            </p>
                                        </div>
                                    </div>
                                    <span
                                        className={cn(
                                            "text-[10px] font-mono font-bold px-2 py-0.5 rounded border",
                                            getRiskBgColor(acc.risk)
                                        )}
                                    >
                                        {acc.risk}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Blockchain Verification Layer */}
                    {transaction.verified_signature_id && (
                        <div className="glass-card p-4 border-cyan-500/10 bg-cyan-500/[0.02]">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
                                    <Shield className="w-3 h-3" />
                                    Blockchain Verification Layer
                                </h3>
                                <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[8px] font-bold border border-emerald-500/20">
                                    IMMUTABLE
                                </span>
                            </div>
                            <div className="font-mono text-[9px] text-slate-500 break-all bg-black/20 p-2 rounded border border-white/5 leading-relaxed">
                                {transaction.verified_signature_id}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
