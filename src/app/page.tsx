"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  ShieldAlert,
  Activity,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import {
  generateTransactions,
  generateTransactionVolumeData,
  generateRiskDistribution,
  generateHourlyActivity,
  generateNewFraudTransaction,
  type Transaction,
} from "@/lib/mock-data";
import { useTransactions } from "@/hooks/useTransactions";
import { formatCurrency, getRiskBgColor } from "@/lib/utils";

export default function DashboardPage() {
  const { transactions, isLoading, triggerSimulation } = useTransactions();
  const [volumeData, setVolumeData] = useState(generateTransactionVolumeData());
  const [riskDist] = useState(generateRiskDistribution());
  const [hourlyData] = useState(generateHourlyActivity());
  
  const [metrics, setMetrics] = useState([
    { label: "Total Transactions", value: "0", change: "+0%", isPositive: true, icon: Activity, gradient: "from-blue-500/20 to-cyan-500/20", iconColor: "text-blue-400" },
    { label: "Fraud Alerts", value: "0", change: "+0%", isPositive: false, icon: ShieldAlert, gradient: "from-red-500/20 to-orange-500/20", iconColor: "text-red-400" },
    { label: "Avg Risk Score", value: "0", change: "+0%", isPositive: true, icon: TrendingUp, gradient: "from-purple-500/20 to-pink-500/20", iconColor: "text-purple-400" },
    { label: "Flagged Accounts", value: "0", change: "+0%", icon: Users, gradient: "from-amber-500/20 to-yellow-500/20", iconColor: "text-amber-400" },
  ]);

  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    if (transactions.length === 0) return;

    const totalTxns = transactions.length;
    const fraudAlerts = transactions.filter((t) => t.status === "Fraud").length;
    const avgRisk = Math.round(transactions.reduce((acc, t) => acc + t.riskScore, 0) / transactions.length);
    const flaggedAccounts = new Set(
      transactions
        .filter((t) => t.riskScore > 70)
        .flatMap((t) => [t.senderAccount, t.receiverAccount])
    ).size;

    setMetrics([
      { label: "Total Transactions", value: totalTxns.toLocaleString(), change: "+12.5%", isPositive: true, icon: Activity, gradient: "from-blue-500/20 to-cyan-500/20", iconColor: "text-blue-400" },
      { label: "Fraud Alerts", value: fraudAlerts.toString(), change: "+3.2%", isPositive: false, icon: ShieldAlert, gradient: "from-red-500/20 to-orange-500/20", iconColor: "text-red-400" },
      { label: "Avg Risk Score", value: avgRisk.toString(), change: "-2.1%", isPositive: true, icon: TrendingUp, gradient: "from-purple-500/20 to-pink-500/20", iconColor: "text-purple-400" },
      { label: "Flagged Accounts", value: flaggedAccounts.toString(), change: "+1", isPositive: false, icon: Users, gradient: "from-amber-500/20 to-yellow-500/20", iconColor: "text-amber-400" },
    ]);
  }, [transactions]);

  // Simulate real-time updates for volume chart
  useEffect(() => {
    const interval = setInterval(() => {
      setVolumeData(generateTransactionVolumeData());
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const simulateFraud = async () => {
    setIsSimulating(true);
    await triggerSimulation();
    setTimeout(() => setIsSimulating(false), 1500);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time fraud monitoring & network analysis
          </p>
        </div>
        <button
          onClick={simulateFraud}
          disabled={isSimulating}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${isSimulating
            ? "bg-red-500/20 text-red-300 cursor-not-allowed"
            : "bg-gradient-to-r from-red-500 to-orange-500 text-white hover:shadow-lg hover:shadow-red-500/25 hover:scale-105 active:scale-95"
            }`}
        >
          {isSimulating ? (
            <>
              <AlertTriangle className="w-4 h-4 animate-pulse" />
              Injecting Fraud...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              Simulate Fraud
            </>
          )}
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, i) => (
          <div
            key={metric.label}
            className="glass-card p-5 cursor-default"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="flex items-start justify-between">
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${metric.gradient} flex items-center justify-center`}
              >
                <metric.icon className={`w-5 h-5 ${metric.iconColor}`} />
              </div>
              {metric.change && (
                <div
                  className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${metric.isPositive
                    ? "text-emerald-400 bg-emerald-500/10"
                    : "text-red-400 bg-red-500/10"
                    }`}
                >
                  {metric.isPositive ? (
                    <ArrowUpRight className="w-3 h-3" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3" />
                  )}
                  {metric.change}
                </div>
              )}
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold text-white counter-animate">
                {metric.value}
              </p>
              <p className="text-xs text-slate-400 mt-1">{metric.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Transaction Volume Chart */}
        <div className="lg:col-span-2 chart-container">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Transaction Volume</h3>
              <p className="text-xs text-slate-500">Last 7 days</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                Total
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                Suspicious
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                Fraud
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={volumeData}>
              <defs>
                <linearGradient id="gradTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradSuspicious" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradFraud" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(139,92,246,0.08)"
              />
              <XAxis
                dataKey="date"
                tick={{ fill: "#64748b", fontSize: 11 }}
                axisLine={{ stroke: "rgba(139,92,246,0.1)" }}
              />
              <YAxis
                tick={{ fill: "#64748b", fontSize: 11 }}
                axisLine={{ stroke: "rgba(139,92,246,0.1)" }}
              />
              <Tooltip
                contentStyle={{
                  background: "rgba(15,15,25,0.95)",
                  border: "1px solid rgba(139,92,246,0.2)",
                  borderRadius: "12px",
                  color: "#e2e8f0",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="total"
                stroke="#8b5cf6"
                fillOpacity={1}
                fill="url(#gradTotal)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="suspicious"
                stroke="#f59e0b"
                fillOpacity={1}
                fill="url(#gradSuspicious)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="fraud"
                stroke="#ef4444"
                fillOpacity={1}
                fill="url(#gradFraud)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Risk Distribution */}
        <div className="chart-container">
          <h3 className="text-sm font-semibold text-white mb-1">Risk Distribution</h3>
          <p className="text-xs text-slate-500 mb-2">Current portfolio</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={riskDist}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                dataKey="value"
                paddingAngle={3}
                strokeWidth={0}
              >
                {riskDist.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "rgba(15,15,25,0.95)",
                  border: "1px solid rgba(139,92,246,0.2)",
                  borderRadius: "12px",
                  color: "#e2e8f0",
                  fontSize: "12px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {riskDist.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between text-xs"
              >
                <span className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: item.fill }}
                  />
                  <span className="text-slate-400">{item.name}</span>
                </span>
                <span className="text-white font-medium">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hourly Activity + Recent Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Hourly Activity */}
        <div className="chart-container">
          <h3 className="text-sm font-semibold text-white mb-1">
            24-Hour Activity
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Transactions & alerts by hour
          </p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={hourlyData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(139,92,246,0.08)"
              />
              <XAxis
                dataKey="hour"
                tick={{ fill: "#64748b", fontSize: 9 }}
                axisLine={{ stroke: "rgba(139,92,246,0.1)" }}
                interval={3}
              />
              <YAxis
                tick={{ fill: "#64748b", fontSize: 11 }}
                axisLine={{ stroke: "rgba(139,92,246,0.1)" }}
              />
              <Tooltip
                contentStyle={{
                  background: "rgba(15,15,25,0.95)",
                  border: "1px solid rgba(139,92,246,0.2)",
                  borderRadius: "12px",
                  color: "#e2e8f0",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="transactions" fill="#8b5cf6" radius={[4, 4, 0, 0]} opacity={0.7} />
              <Bar dataKey="alerts" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Fraud Alerts */}
        <div className="chart-container">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Recent Fraud Alerts</h3>
              <p className="text-xs text-slate-500">Latest flagged transactions</p>
            </div>
            <span className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-red-500/10 text-red-400 text-xs font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 live-pulse" />
              Live
            </span>
          </div>
          <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
            {transactions
              .filter((t) => t.status === "Fraud" || t.status === "Suspicious")
              .slice(0, 6)
              .map((txn) => (
                <div
                  key={txn.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-purple-500/20 transition-all"
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${txn.status === "Fraud"
                      ? "bg-red-500/20"
                      : "bg-yellow-500/20"
                      }`}
                  >
                    <AlertTriangle
                      className={`w-4 h-4 ${txn.status === "Fraud"
                        ? "text-red-400"
                        : "text-yellow-400"
                        }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-white truncate">
                      {txn.sender} → {txn.receiver}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {txn.id} • {formatCurrency(txn.amount)}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-mono font-bold px-2 py-1 rounded-lg border ${getRiskBgColor(
                      txn.riskScore
                    )}`}
                  >
                    {txn.riskScore}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
