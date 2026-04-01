"use client";

import React, { useState, useEffect } from "react";
import {
    Search,
    Filter,
    ArrowUpDown,
    AlertTriangle,
    CheckCircle2,
    Eye,
    Zap,
} from "lucide-react";
import { cn, formatCurrency, formatDate, getRiskBgColor, getStatusColor } from "@/lib/utils";
import { type Transaction } from "@/lib/mock-data";
import { useTransactions } from "@/hooks/useTransactions";
import FraudDetailsPanel from "@/components/fraud-details-panel";
import ManualInputForm from "@/components/manual-input-form";

export default function TransactionsPage() {
    const { transactions, injectScenario, refreshTransactions } = useTransactions();
    const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [showHighRiskOnly, setShowHighRiskOnly] = useState(false);
    const [statusFilter, setStatusFilter] = useState<string>("All");
    const [isInjecting, setIsInjecting] = useState(false);

    useEffect(() => {
        let filtered = [...transactions];

        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            filtered = filtered.filter(
                (t) =>
                    t.id.toLowerCase().includes(q) ||
                    t.sender.toLowerCase().includes(q) ||
                    t.receiver.toLowerCase().includes(q) ||
                    t.senderAccount.toLowerCase().includes(q) ||
                    t.receiverAccount.toLowerCase().includes(q)
            );
        }

        if (showHighRiskOnly) {
            filtered = filtered.filter((t) => t.riskScore >= 70);
        }

        if (statusFilter !== "All") {
            filtered = filtered.filter((t) => t.status === statusFilter);
        }

        setFilteredTransactions(filtered);
    }, [transactions, searchQuery, showHighRiskOnly, statusFilter]);

    const handleInject = async () => {
        setIsInjecting(true);
        await injectScenario();
        setTimeout(() => setIsInjecting(false), 1200);
    };

    const statusCounts = {
        All: transactions.length,
        Normal: transactions.filter((t) => t.status === "Normal").length,
        Suspicious: transactions.filter((t) => t.status === "Suspicious").length,
        Fraud: transactions.filter((t) => t.status === "Fraud").length,
    };

    return (
        <div className="space-y-6 animate-fade-in pb-10">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Financial Intelligence Monitor</h1>
                    <p className="text-sm text-slate-400 mt-1">
                        Live adversarial analysis and real-time fraud detection
                    </p>
                </div>
                <button
                    onClick={handleInject}
                    disabled={isInjecting}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${isInjecting
                            ? "bg-orange-500/10 text-orange-300 cursor-not-allowed"
                            : "bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:shadow-lg hover:shadow-orange-500/25 hover:scale-105 active:scale-95"
                        }`}
                >
                    <Zap className="w-4 h-4" />
                    {isInjecting ? "Injecting..." : "🔥 Inject Test Scenario"}
                </button>
            </div>

            {/* Manual Input Form */}
            <ManualInputForm onSuccess={refreshTransactions} />

            {/* Filters */}
            <div className="glass-card p-4">
                <div className="flex flex-col md:flex-row gap-4">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Search by ID, sender, or receiver..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/20 transition-all"
                        />
                    </div>

                    {/* Status filter tabs */}
                    <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10">
                        {(["All", "Normal", "Suspicious", "Fraud"] as const).map((status) => (
                            <button
                                key={status}
                                onClick={() => setStatusFilter(status)}
                                className={cn(
                                    "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                                    statusFilter === status
                                        ? "bg-purple-500/20 text-purple-300 shadow-sm"
                                        : "text-slate-400 hover:text-slate-300"
                                )}
                            >
                                {status}{" "}
                                <span className="text-[10px] opacity-60">
                                    ({statusCounts[status]})
                                </span>
                            </button>
                        ))}
                    </div>

                    {/* High-risk toggle */}
                    <button
                        onClick={() => setShowHighRiskOnly(!showHighRiskOnly)}
                        className={cn(
                            "flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium border transition-all",
                            showHighRiskOnly
                                ? "bg-red-500/20 border-red-500/30 text-red-300"
                                : "bg-white/5 border-white/10 text-slate-400 hover:border-red-500/30 hover:text-red-300"
                        )}
                    >
                        <Filter className="w-3.5 h-3.5" />
                        High Risk Only
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/5">
                                {["Transaction ID", "Sender", "Receiver", "Type", "Amount", "Risk Score", "Status", "Time", ""].map(
                                    (header) => (
                                        <th
                                            key={header}
                                            className="px-4 py-3 text-left text-[10px] font-semibold text-slate-500 uppercase tracking-wider"
                                        >
                                            <div className="flex items-center gap-1">
                                                {header}
                                                {header && <ArrowUpDown className="w-2.5 h-2.5 opacity-40" />}
                                            </div>
                                        </th>
                                    )
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTransactions.slice(0, 12).map((txn, i) => (
                                <tr
                                    key={txn.id}
                                    className="border-b border-white/[0.03] table-row-hover cursor-pointer transition-colors"
                                    onClick={() => setSelectedTransaction(txn)}
                                    style={{ animationDelay: `${i * 20}ms` }}
                                >
                                    <td className="px-4 py-4 whitespace-nowrap">
                                        <span className="text-[11px] font-mono text-slate-300">
                                            {txn.id}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div>
                                            <p className="text-xs font-medium text-white">{txn.sender}</p>
                                            <p className="text-[10px] text-slate-500">{txn.senderAccount}</p>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div>
                                            <p className="text-xs font-medium text-white">{txn.receiver}</p>
                                            <p className="text-[10px] text-slate-500">{txn.receiverAccount}</p>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="text-[10px] font-bold text-blue-400 uppercase">
                                            {txn.type || "TRANSFER"}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="text-xs font-semibold text-white">
                                            {formatCurrency(txn.amount)}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={cn(
                                                "inline-flex px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border risk-badge",
                                                getRiskBgColor(txn.riskScore)
                                            )}
                                        >
                                            {txn.riskScore}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={cn(
                                                "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border",
                                                getStatusColor(txn.status)
                                            )}
                                        >
                                            {txn.status === "Fraud" && <AlertTriangle className="w-2.5 h-2.5" />}
                                            {txn.status === "Normal" && <CheckCircle2 className="w-2.5 h-2.5" />}
                                            {txn.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="text-[10px] text-slate-500">
                                            {formatDate(txn.timestamp)}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <button className="p-1.5 rounded-lg hover:bg-white/5 transition-colors">
                                            <Eye className="w-3.5 h-3.5 text-slate-400" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredTransactions.length === 0 && (
                    <div className="py-16 text-center">
                        <Search className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                        <p className="text-sm text-slate-500">No transactions found</p>
                        <p className="text-xs text-slate-600 mt-1">
                            Try adjusting your filters
                        </p>
                    </div>
                )}
            </div>

            {/* Fraud Details Panel */}
            <FraudDetailsPanel
                transaction={selectedTransaction}
                onClose={() => setSelectedTransaction(null)}
            />
        </div>
    );
}
