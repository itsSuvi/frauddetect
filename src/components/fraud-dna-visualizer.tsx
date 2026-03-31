"use client";

import React from "react";
import { Dna, Fingerprint, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FraudDNA } from "@/lib/mock-data";

interface FraudDNAVisualizerProps {
    dna: FraudDNA;
}

export default function FraudDNAVisualizer({ dna }: FraudDNAVisualizerProps) {
    // Generate some random heights for the "DNA" bars based on the hash
    const barCount = 40;
    const bars = Array.from({ length: barCount }).map((_, i) => {
        const charCode = dna.hash.charCodeAt((i % (dna.hash.length - 2)) + 2);
        const height = (charCode % 100) + 20; // 20% to 120%
        return height;
    });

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
                            Active Pattern: {dna.pattern}
                        </span>
                    </div>
                </div>

                {/* DNA Visualization Bars */}
                <div className="flex items-end gap-[2px] h-16 mb-4 bg-black/20 rounded-lg p-2 border border-white/5">
                    {bars.map((height, i) => (
                        <div
                            key={i}
                            className={cn(
                                "flex-1 rounded-t-[1px] transition-all duration-1000 ease-out",
                                i % 2 === 0 ? "bg-red-500/40" : "bg-red-400/20"
                            )}
                            style={{ 
                                height: `${Math.min(100, height)}%`,
                                transitionDelay: `${i * 10}ms`
                            }}
                        />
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
