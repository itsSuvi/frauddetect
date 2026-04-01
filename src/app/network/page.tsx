"use client";

import React from "react";
import {
    ZoomIn,
    ZoomOut,
    Maximize2,
    AlertTriangle,
    Info,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useLiveGraph } from "@/hooks/useLiveGraph";
import NetworkGraph from "@/components/NetworkGraph";
import { Map as MapIcon, Orbit } from "lucide-react";

export default function NetworkGraphPage() {
    const { graphData, isLoading } = useLiveGraph(3000); // Polling every 3s
    const [mapMode, setMapMode] = React.useState(false);

    const nodes = graphData.nodes || [];
    const links = graphData.links || [];

    const legendItems = [
        { label: "High Risk Node (Fraud DNA)", color: "#ef4444", glow: true },
        { label: "Medium Risk Node (Watchlist)", color: "#f97316" },
        { label: "Low Risk Node (Verified)", color: "#10b981" },
        { label: "Fraud Vector", color: "#ef4444", dashed: true },
        { label: "Normal Transfer", color: "#64748b", dashed: false },
    ];

    const criticalNodes = nodes.filter((n) => n.risk_level === "CRITICAL");
    const warningNodes = nodes.filter((n) => n.risk_level === "WARNING");
    const fraudLinks = links.filter((l) => l.is_fraud);

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Live Intelligence Network</h1>
                    <p className="text-sm text-slate-400 mt-1">
                        Interact with the evolving force-directed threat radar
                    </p>
                </div>
                
                <button
                    onClick={() => setMapMode(!mapMode)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 shadow-sm"
                >
                    {mapMode ? <Orbit className="w-4 h-4 text-cyan-400" /> : <MapIcon className="w-4 h-4 text-emerald-400" />}
                    {mapMode ? "Switch to Physics View" : "Switch to Indian Map View"}
                </button>
            </div>

            {/* Info banner */}
            {criticalNodes.length > 0 && (
                <div className="glass-card p-3 flex items-center gap-3 border-red-500/20 bg-red-500/[0.02] animate-pulse-slow">
                    <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                    <p className="text-xs text-slate-400">
                        <span className="text-red-400 font-bold">Threat Identified: </span>
                        {criticalNodes.length} critical entities mapped to Fraud DNA patterns. Network graph highlights affected topologies automatically.
                    </p>
                </div>
            )}

            <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
                {/* Graph component - spans 3 cols */}
                <div className="xl:col-span-3 h-[600px]">
                    <NetworkGraph data={graphData} mapMode={mapMode} />
                </div>

                {/* Sidebar Stats & Legend */}
                <div className="space-y-4 h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                    {/* Legend */}
                    <div className="glass-card p-4">
                        <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
                            <Info className="w-4 h-4 text-slate-400" />
                            Visual Map Engine
                        </h3>
                        <div className="space-y-3">
                            {legendItems.map((item) => (
                                <div key={item.label} className="flex items-center gap-3">
                                    {item.dashed !== undefined ? (
                                        <div className="w-5 flex items-center">
                                            <div
                                                className="w-5 h-0.5"
                                                style={{
                                                    backgroundColor: item.color,
                                                    ...(item.dashed
                                                        ? { backgroundImage: `repeating-linear-gradient(90deg, ${item.color} 0, ${item.color} 3px, transparent 3px, transparent 6px)`, backgroundColor: "transparent" }
                                                        : {}),
                                                }}
                                            />
                                        </div>
                                    ) : (
                                        <div className="relative">
                                            {item.glow && (
                                                <div 
                                                    className="absolute inset-0 rounded-full animate-ping"
                                                    style={{ backgroundColor: item.color, opacity: 0.4 }} 
                                                />
                                            )}
                                            <div
                                                className="w-3.5 h-3.5 rounded-full relative z-10"
                                                style={{ backgroundColor: item.color, opacity: 0.9 }}
                                            />
                                        </div>
                                    )}
                                    <span className="text-xs text-slate-400 font-medium">{item.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Network Stats */}
                    <div className="glass-card p-4">
                        <h3 className="text-sm font-semibold text-white mb-3 border-b border-white/5 pb-2">
                            Network Topology Stats
                        </h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400">Total Entities</span>
                                <span className="text-xs font-bold text-white">{nodes.length}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400">Total Vectors</span>
                                <span className="text-xs font-bold text-white">{links.length}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400">Malicious Vectors</span>
                                <span className="text-xs font-bold text-red-400 animate-pulse">
                                    {fraudLinks.length}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400">Critical Entities</span>
                                <span className="text-xs font-bold text-red-500">
                                    {criticalNodes.length}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400">Watchlist Suspects</span>
                                <span className="text-xs font-bold text-orange-400">
                                    {warningNodes.length}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* High Risk Accounts Feed */}
                    {criticalNodes.length > 0 && (
                        <div className="glass-card p-4">
                            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
                                <AlertTriangle className="w-4 h-4 text-red-500" />
                                Hostile Actors
                            </h3>
                            <div className="space-y-2">
                                {criticalNodes.map((node) => (
                                    <div
                                        key={node.id}
                                        className="flex flex-col p-2.5 rounded-lg bg-red-500/5 border border-red-500/20"
                                    >
                                        <div className="flex items-center justify-between">
                                            <p className="text-xs font-bold text-red-100">{node.label}</p>
                                            <span className="text-[9px] uppercase font-bold text-red-500 bg-red-500/10 px-1.5 py-0.5 rounded">
                                                DNA MATCH
                                            </span>
                                        </div>
                                        <p className="text-[10px] font-mono text-slate-500 mt-1">{node.id}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
