/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useRef, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { type GraphNode, type GraphLink } from "@/hooks/useLiveGraph";

// Dynamically import ForceGraph2D to avoid SSR issues
const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), {
    ssr: false,
});

interface NetworkGraphProps {
    data: {
        nodes: GraphNode[];
        links: GraphLink[];
    };
    mapMode?: boolean;
}

export default function NetworkGraph({ data, mapMode = false }: NetworkGraphProps) {
    const fgRef = useRef<any>();
    const [dimensions, setDimensions] = useState({ width: 800, height: 400 });
    const containerRef = useRef<HTMLDivElement>(null);
    const [mapImg, setMapImg] = useState<HTMLImageElement | null>(null);

    // Load SVG Map
    useEffect(() => {
        const img = new Image();
        img.src = '/india-map.svg';
        img.onload = () => setMapImg(img);
    }, []);

    // Apply geographic pinning when mapMode toggles or new nodes arrive
    useEffect(() => {
        data.nodes.forEach(node => {
            if (mapMode && node.cx !== undefined && node.cy !== undefined) {
                node.fx = node.cx;
                node.fy = node.cy;
            } else {
                delete node.fx;
                delete node.fy;
            }
        });
        
        if (fgRef.current) {
            fgRef.current.d3ReheatSimulation();
            if (mapMode) {
                // Instantly pan to India and zoom
                fgRef.current.centerAt(20, -10, 800);
                fgRef.current.zoom(1.6, 800);
            }
        }
    }, [mapMode, data.nodes]);

    // Responsive dimensions
    useEffect(() => {
        if (!containerRef.current) return;
        const observer = new ResizeObserver((entries) => {
            const { width, height } = entries[0].contentRect;
            setDimensions({ width, height: Math.max(height, 400) });
        });
        observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, []);

    // Custom Canvas Rendering for Nodes
    const paintNode = React.useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
        const n = node as GraphNode;
        const x = n.x || 0;
        const y = n.y || 0;
        
        const label = n.label ? n.label.split(" ")[0] : "";
        const radius = label.length > 5 ? 14 : 12;

        // Colors
        const isCritical = n.risk_level === "CRITICAL";
        const isWarning = n.risk_level === "WARNING";
        const color = isCritical ? "#ef4444" : isWarning ? "#f97316" : "#10b981"; // red, orange, green

        // Draw Pulsing Glow for CRITICAL and subtle glow for others
        if (isCritical) {
            const time = Date.now() / 300;
            const pulseRadius = radius + 4 + Math.abs(Math.sin(time) * 6);
            ctx.beginPath();
            ctx.arc(x, y, pulseRadius, 0, 2 * Math.PI, false);
            ctx.fillStyle = "rgba(239, 68, 68, 0.15)";
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(x, y, pulseRadius, 0, 2 * Math.PI, false);
            ctx.strokeStyle = "rgba(239, 68, 68, 0.4)";
            ctx.lineWidth = 1 / globalScale;
            ctx.stroke();
        } else if (isWarning) {
            ctx.beginPath();
            ctx.arc(x, y, radius + 4, 0, 2 * Math.PI, false);
            ctx.fillStyle = "rgba(249, 115, 22, 0.1)";
            ctx.fill();
        } else {
            ctx.beginPath();
            ctx.arc(x, y, radius + 4, 0, 2 * Math.PI, false);
            ctx.fillStyle = "rgba(16, 185, 129, 0.1)";
            ctx.fill();
        }

        // Inner Circle (Slate-900)
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * Math.PI, false);
        ctx.fillStyle = "#0f172a";
        ctx.fill();

        // Colored Border
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * Math.PI, false);
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.5, 2 / globalScale);
        ctx.stroke();

        // Label inside node
        const fontSize = 8;
        ctx.font = `600 ${fontSize}px Inter, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
        ctx.fillText(label, x, y);
        
        // City label if map mode
        if (mapMode && n.city && globalScale > 1.2) {
             ctx.fillStyle = "rgba(148, 163, 184, 0.8)";
             ctx.font = `500 ${fontSize - 2}px Inter, sans-serif`;
             ctx.fillText(n.city, x, y + radius + 8);
        }
    }, [mapMode]);

    // Custom Canvas Rendering for Links
    const paintLink = React.useCallback((link: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
        const l = link as GraphLink;
        const start = link.source as GraphNode;
        const end = link.target as GraphNode;

        if (!start.x || !start.y || !end.x || !end.y) return;

        // Math for line to stop at node border
        const label = end.label ? end.label.split(" ")[0] : "";
        const targetRadius = (label.length > 5 ? 14 : 12) + 2; // + padding
        const angle = Math.atan2(end.y - start.y, end.x - start.x);
        
        const arrowX = end.x - Math.cos(angle) * targetRadius;
        const arrowY = end.y - Math.sin(angle) * targetRadius;

        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(arrowX, arrowY);
        
        ctx.lineWidth = l.is_fraud ? 2.5 / globalScale : 1 / globalScale;
        
        if (l.is_fraud) {
            ctx.strokeStyle = "rgba(239, 68, 68, 0.8)"; // Red
            ctx.setLineDash([6 / globalScale, 4 / globalScale]); // Dashed
        } else {
            ctx.strokeStyle = "rgba(100, 116, 139, 0.4)"; // Slate-500 transparent
            ctx.setLineDash([]); // Solid
        }
        
        ctx.stroke();
        ctx.setLineDash([]); // Reset

        // Draw Arrowhead
        const arrowLen = Math.max(5, 8 / globalScale);
        ctx.beginPath();
        ctx.moveTo(arrowX, arrowY);
        ctx.lineTo(arrowX - arrowLen * Math.cos(angle - Math.PI/7), arrowY - arrowLen * Math.sin(angle - Math.PI/7));
        ctx.lineTo(arrowX - arrowLen * Math.cos(angle + Math.PI/7), arrowY - arrowLen * Math.sin(angle + Math.PI/7));
        ctx.closePath();
        ctx.fillStyle = l.is_fraud ? "rgba(239, 68, 68, 0.9)" : "rgba(100, 116, 139, 0.6)";
        ctx.fill();
    }, []);

    // Draw Map Background
    const drawBackground = React.useCallback((ctx: CanvasRenderingContext2D) => {
        if (!mapMode || !mapImg) return;
        const mapW = 400; 
        const mapH = 450;
        ctx.globalAlpha = 0.15; // Make it distinct but not overpowering
        // Offset perfectly to line up with the defined cx, cy bounding box approximations
        ctx.drawImage(mapImg, -mapW/2 + 20, -mapH/2 - 20, mapW, mapH);
        ctx.globalAlpha = 1.0;
    }, [mapMode, mapImg]);

    if (!data.nodes.length) {
        return (
            <div className="w-full h-[400px] flex items-center justify-center text-slate-500 font-mono text-sm border border-white/5 rounded-xl bg-black/20">
                [ Awaiting Network Data ]
            </div>
        );
    }

    return (
        <div 
            ref={containerRef} 
            className="w-full h-full min-h-[400px] rounded-xl overflow-hidden border border-white/10 bg-slate-950 shadow-2xl relative group"
        >
            <div className="absolute top-4 left-4 z-10 pointers-events-none">
                <h3 className="text-white font-bold tracking-tight bg-slate-950/80 px-2 py-1 rounded backdrop-blur border border-white/5 inline-block text-sm">
                    Live Entity Network
                </h3>
                <div className="flex gap-3 mt-2 text-[10px] font-mono text-slate-400 bg-slate-950/80 px-2 py-1.5 rounded backdrop-blur border border-white/5">
                    <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Safe</span>
                    <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-orange-500"></div> Watchlist</span>
                    <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div> Fraud DNA</span>
                </div>
            </div>

            <ForceGraph2D
                ref={fgRef}
                width={dimensions.width}
                height={dimensions.height}
                graphData={data}
                nodeCanvasObject={paintNode}
                linkCanvasObject={paintLink}
                backgroundColor="#020617" // slate-950
                onRenderFramePre={drawBackground}
                nodeRelSize={5}
                linkColor={(link: any) => link.is_fraud ? "rgba(239,68,68,0.8)" : "rgba(255,255,255,0.2)"}
                linkWidth={(link: any) => link.is_fraud ? 2 : 1}
                cooldownTicks={100}
                d3AlphaDecay={0.02}
                d3VelocityDecay={0.3}
            />
        </div>
    );
}
