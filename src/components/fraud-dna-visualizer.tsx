"use client";

import React from "react";
import { Dna, Fingerprint, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FraudDNA } from "@/lib/mock-data";

interface FraudDNAVisualizerProps {
    dna: FraudDNA;
}

export default function FraudDNAVisualizer({ dna }: FraudDNAVisualizerProps) {
    // DNA has 8 bytes (0-255). Convert to percentages (0-100%).
    // Fallback to exactly user's example if missing for some reason.
    const dnaBytes = dna.bytes && dna.bytes.length === 8 
        ? dna.bytes 
        : [120, 255, 200, 30, 255, 180, 220, 95];
    
    const bars = dnaBytes.map(b => (b / 255) * 100);

    const LABELS = [
        "Amount", "Balance", "Velocity", "Time", 
        "Protocol", "Dataset", "Rules", "Risk"
    ];

    return (
        <div className="glass-card p-4 border-red-500/20 bg-red-500/[0.02] overflow-hidden relative">
            {/* Background Glow */}
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-red-500/10 blur-[64px] rounded-full" />
            
            <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                        <Fingerprint className="w-4 h-4 text-red-400" />
                        Fraud DNA Fingerprint
                    </h3>
                    <div className="px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20 flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                        <span className="text-[10px] font-bold text-red-300 uppercase tracking-tighter">
                            Active Pattern: {dna.dna_pattern_name || dna.pattern}
                        </span>
                    </div>
                </div>

                {/* DNA Visualization Bars */}
                <div className="flex items-end justify-between gap-1.5 h-28 mb-6 bg-black/20 rounded-lg p-3 pb-1 border border-white/5">
                    {bars.map((height, i) => (
                        <div key={i} className="flex flex-col items-center justify-end w-full h-full group relative">
                            {/* Bar */}
                            <div
                                className={cn(
                                    "w-full rounded-t-sm transition-all duration-1000 ease-out border-t border-white/10",
                                    height > 75 ? "bg-gradient-to-t from-red-600 to-red-400 shadow-[0_0_10px_rgba(239,68,68,0.5)]" : 
                                    height > 40 ? "bg-gradient-to-t from-orange-600 to-orange-400" : 
                                    "bg-gradient-to-t from-emerald-600 to-emerald-400 opacity-60"
                                )}
                                style={{ 
                                    height: `${Math.max(4, height)}%`,
                                    transitionDelay: `${i * 100}ms`
                                }}
                            />
                            {/* Byte Value Overlay */}
                            <span className="absolute bottom-[22px] text-[8px] font-mono font-bold text-white/50 group-hover:text-white transition-colors block">
                                {dnaBytes[i]}
                            </span>
                            {/* Label */}
                            <span className="text-[8px] text-slate-400 mt-1 font-mono text-center leading-tight truncate w-full">
                                {LABELS[i]}
                            </span>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                    {/* Score Bar */}
                    <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="text-slate-400 font-medium">Pattern Strength</span>
                            <span className="text-red-400 font-bold">{dna.score}%</span>
                        </div>
                        <div className="w-full h-2 rounded-sm bg-white/5 overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-red-600 to-red-400 transition-all duration-1000 shadow-[0_0_8px_rgba(239,68,68,0.4)]"
                                style={{ width: `${dna.score}%` }}
                            />
                        </div>
                    </div>

                    {/* Features List */}
                    <div className="space-y-1">
                        <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Identified Markers</p>
                        <div className="flex flex-wrap gap-1">
                            {dna.features.map((feature, i) => (
                                <span 
                                    key={i} 
                                    className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300"
                                >
                                    {feature}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Blockchain Hash / Verified ID */}
                <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <div className="flex items-center gap-2">
                        <ShieldAlert className="w-3 h-3 text-red-500/60" />
                        <span className="text-[9px] text-slate-500 font-mono">VERIFIED SIGNATURE</span>
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono truncate max-w-[150px]">
                        {dna.hash}
                    </span>
                </div>
            </div>
            
            {/* Visual Decoration */}
            <div className="absolute bottom-0 right-0 p-1 opacity-10">
                <Dna className="w-12 h-12 text-red-500" />
            </div>
        </div>
    );
}
