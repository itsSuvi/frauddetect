"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
    ZoomIn,
    ZoomOut,
    Maximize2,
    AlertTriangle,
    Info,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { generateNetworkData, type NetworkNode, type NetworkEdge } from "@/lib/mock-data";

interface PositionedNode extends NetworkNode {
    x: number;
    y: number;
    vx: number;
    vy: number;
}

export default function NetworkGraphPage() {
    const svgRef = useRef<SVGSVGElement>(null);
    const [nodes, setNodes] = useState<PositionedNode[]>([]);
    const [edges, setEdges] = useState<NetworkEdge[]>([]);
    const [hoveredNode, setHoveredNode] = useState<string | null>(null);
    const [zoom, setZoom] = useState(1);
    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

    useEffect(() => {
        const updateDimensions = () => {
            const container = svgRef.current?.parentElement;
            if (container) {
                setDimensions({
                    width: container.clientWidth,
                    height: Math.max(500, container.clientHeight),
                });
            }
        };

        updateDimensions();
        window.addEventListener("resize", updateDimensions);
        return () => window.removeEventListener("resize", updateDimensions);
    }, []);

    useEffect(() => {
        const data = generateNetworkData();
        const cx = dimensions.width / 2;
        const cy = dimensions.height / 2;

        // Position nodes in a circular layout with some randomness
        const positionedNodes: PositionedNode[] = data.nodes.map((node, i) => {
            const angle = (i / data.nodes.length) * Math.PI * 2;
            const radius = node.riskLevel === "high" ? 100 : node.riskLevel === "medium" ? 170 : 240;
            return {
                ...node,
                x: cx + Math.cos(angle) * radius + (Math.random() - 0.5) * 40,
                y: cy + Math.sin(angle) * radius + (Math.random() - 0.5) * 40,
                vx: 0,
                vy: 0,
            };
        });

        setNodes(positionedNodes);
        setEdges(data.edges);
    }, [dimensions]);

    // Simple force simulation
    useEffect(() => {
        if (nodes.length === 0) return;

        let animationFrame: number;
        let iteration = 0;
        const maxIterations = 100;

        const simulate = () => {
            if (iteration >= maxIterations) return;

            setNodes((prevNodes) => {
                const newNodes = prevNodes.map((node) => ({ ...node }));
                const cx = dimensions.width / 2;
                const cy = dimensions.height / 2;

                // Repulsion between nodes
                for (let i = 0; i < newNodes.length; i++) {
                    for (let j = i + 1; j < newNodes.length; j++) {
                        const dx = newNodes[j].x - newNodes[i].x;
                        const dy = newNodes[j].y - newNodes[i].y;
                        const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
                        const force = 2000 / (dist * dist);
                        const fx = (dx / dist) * force;
                        const fy = (dy / dist) * force;
                        newNodes[i].vx -= fx;
                        newNodes[i].vy -= fy;
                        newNodes[j].vx += fx;
                        newNodes[j].vy += fy;
                    }
                }

                // Attraction along edges
                edges.forEach((edge) => {
                    const source = newNodes.find((n) => n.id === edge.source);
                    const target = newNodes.find((n) => n.id === edge.target);
                    if (source && target) {
                        const dx = target.x - source.x;
                        const dy = target.y - source.y;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        const force = (dist - 150) * 0.01;
                        const fx = (dx / dist) * force;
                        const fy = (dy / dist) * force;
                        source.vx += fx;
                        source.vy += fy;
                        target.vx -= fx;
                        target.vy -= fy;
                    }
                });

                // Center gravity
                newNodes.forEach((node) => {
                    node.vx += (cx - node.x) * 0.001;
                    node.vy += (cy - node.y) * 0.001;
                });

                // Apply velocities with damping
                newNodes.forEach((node) => {
                    node.vx *= 0.8;
                    node.vy *= 0.8;
                    node.x += node.vx;
                    node.y += node.vy;
                    // Bound nodes
                    node.x = Math.max(60, Math.min(dimensions.width - 60, node.x));
                    node.y = Math.max(60, Math.min(dimensions.height - 60, node.y));
                });

                return newNodes;
            });

            iteration++;
            animationFrame = requestAnimationFrame(simulate);
        };

        animationFrame = requestAnimationFrame(simulate);
        return () => cancelAnimationFrame(animationFrame);
    }, [edges, dimensions, nodes.length]);

    const getNodeColor = (level: string) => {
        switch (level) {
            case "high":
                return { fill: "#ef4444", stroke: "#dc2626", glow: "rgba(239,68,68,0.4)" };
            case "medium":
                return { fill: "#f59e0b", stroke: "#d97706", glow: "rgba(245,158,11,0.3)" };
            default:
                return { fill: "#10b981", stroke: "#059669", glow: "rgba(16,185,129,0.3)" };
        }
    };

    const getNodeRadius = (node: PositionedNode) => {
        const base = node.riskLevel === "high" ? 24 : node.riskLevel === "medium" ? 18 : 14;
        return hoveredNode === node.id ? base + 4 : base;
    };

    const getConnectedNodes = useCallback(
        (nodeId: string) => {
            return edges
                .filter((e) => e.source === nodeId || e.target === nodeId)
                .map((e) => (e.source === nodeId ? e.target : e.source));
        },
        [edges]
    );

    const isEdgeRelated = (edge: NetworkEdge) => {
        if (!hoveredNode) return true;
        return edge.source === hoveredNode || edge.target === hoveredNode;
    };

    const isNodeRelated = (nodeId: string) => {
        if (!hoveredNode) return true;
        return nodeId === hoveredNode || getConnectedNodes(hoveredNode).includes(nodeId);
    };

    const legendItems = [
        { label: "High Risk Node", color: "#ef4444" },
        { label: "Medium Risk Node", color: "#f59e0b" },
        { label: "Low Risk Node", color: "#10b981" },
        { label: "Suspicious Link", color: "#ef4444", dashed: true },
        { label: "Normal Link", color: "#64748b", dashed: false },
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Network Graph</h1>
                    <p className="text-sm text-slate-400 mt-1">
                        Visualize fraud networks & suspicious account clusters
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setZoom((z) => Math.min(2, z + 0.1))}
                        className="p-2 rounded-lg glass hover:border-purple-500/30 transition-all"
                    >
                        <ZoomIn className="w-4 h-4 text-slate-400" />
                    </button>
                    <button
                        onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
                        className="p-2 rounded-lg glass hover:border-purple-500/30 transition-all"
                    >
                        <ZoomOut className="w-4 h-4 text-slate-400" />
                    </button>
                    <button
                        onClick={() => setZoom(1)}
                        className="p-2 rounded-lg glass hover:border-purple-500/30 transition-all"
                    >
                        <Maximize2 className="w-4 h-4 text-slate-400" />
                    </button>
                </div>
            </div>

            {/* Info banner */}
            <div className="glass-card p-3 flex items-center gap-3 border-yellow-500/20">
                <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                <p className="text-xs text-slate-400">
                    <span className="text-yellow-400 font-medium">Suspicious cluster detected: </span>
                    Accounts ACC-1001, ACC-1002, ACC-1003 are involved in circular transfer patterns.
                    Hover over nodes to explore connections.
                </p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
                {/* Graph */}
                <div className="xl:col-span-3 glass-card overflow-hidden p-0" style={{ minHeight: 500 }}>
                    <svg
                        ref={svgRef}
                        width="100%"
                        height={dimensions.height}
                        viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
                        className="w-full"
                        style={{ transform: `scale(${zoom})`, transformOrigin: "center center" }}
                    >
                        <defs>
                            <filter id="glow-red">
                                <feGaussianBlur stdDeviation="4" result="blur" />
                                <feFlood floodColor="#ef4444" floodOpacity="0.4" />
                                <feComposite in2="blur" operator="in" />
                                <feMerge>
                                    <feMergeNode />
                                    <feMergeNode in="SourceGraphic" />
                                </feMerge>
                            </filter>
                            <filter id="glow-yellow">
                                <feGaussianBlur stdDeviation="3" result="blur" />
                                <feFlood floodColor="#f59e0b" floodOpacity="0.3" />
                                <feComposite in2="blur" operator="in" />
                                <feMerge>
                                    <feMergeNode />
                                    <feMergeNode in="SourceGraphic" />
                                </feMerge>
                            </filter>
                            <filter id="glow-green">
                                <feGaussianBlur stdDeviation="2" result="blur" />
                                <feFlood floodColor="#10b981" floodOpacity="0.3" />
                                <feComposite in2="blur" operator="in" />
                                <feMerge>
                                    <feMergeNode />
                                    <feMergeNode in="SourceGraphic" />
                                </feMerge>
                            </filter>
                            <marker
                                id="arrowhead"
                                markerWidth="8"
                                markerHeight="6"
                                refX="8"
                                refY="3"
                                orient="auto"
                            >
                                <polygon points="0 0, 8 3, 0 6" fill="#64748b" opacity="0.5" />
                            </marker>
                            <marker
                                id="arrowhead-red"
                                markerWidth="8"
                                markerHeight="6"
                                refX="8"
                                refY="3"
                                orient="auto"
                            >
                                <polygon points="0 0, 8 3, 0 6" fill="#ef4444" opacity="0.7" />
                            </marker>
                        </defs>

                        {/* Edges */}
                        {edges.map((edge, i) => {
                            const source = nodes.find((n) => n.id === edge.source);
                            const target = nodes.find((n) => n.id === edge.target);
                            if (!source || !target) return null;

                            const related = isEdgeRelated(edge);
                            return (
                                <line
                                    key={i}
                                    x1={source.x}
                                    y1={source.y}
                                    x2={target.x}
                                    y2={target.y}
                                    stroke={edge.isSuspicious ? "#ef4444" : "#64748b"}
                                    strokeWidth={edge.isSuspicious ? 2.5 : 1.5}
                                    strokeDasharray={edge.isSuspicious ? "6 3" : "none"}
                                    opacity={related ? (edge.isSuspicious ? 0.7 : 0.25) : 0.05}
                                    markerEnd={edge.isSuspicious ? "url(#arrowhead-red)" : "url(#arrowhead)"}
                                    className="transition-opacity duration-300"
                                />
                            );
                        })}

                        {/* Nodes */}
                        {nodes.map((node) => {
                            const colors = getNodeColor(node.riskLevel);
                            const radius = getNodeRadius(node);
                            const related = isNodeRelated(node.id);
                            const isHovered = hoveredNode === node.id;
                            const glowFilter =
                                node.riskLevel === "high"
                                    ? "url(#glow-red)"
                                    : node.riskLevel === "medium"
                                        ? "url(#glow-yellow)"
                                        : "url(#glow-green)";

                            return (
                                <g
                                    key={node.id}
                                    onMouseEnter={() => setHoveredNode(node.id)}
                                    onMouseLeave={() => setHoveredNode(null)}
                                    className="cursor-pointer transition-all duration-300"
                                    opacity={related ? 1 : 0.15}
                                >
                                    {/* Outer glow ring */}
                                    {(isHovered || node.riskLevel === "high") && (
                                        <circle
                                            cx={node.x}
                                            cy={node.y}
                                            r={radius + 8}
                                            fill="none"
                                            stroke={colors.fill}
                                            strokeWidth="1"
                                            opacity={isHovered ? 0.5 : 0.2}
                                            className={node.riskLevel === "high" ? "live-pulse" : ""}
                                        />
                                    )}

                                    {/* Node circle */}
                                    <circle
                                        cx={node.x}
                                        cy={node.y}
                                        r={radius}
                                        fill={`${colors.fill}20`}
                                        stroke={colors.stroke}
                                        strokeWidth="2"
                                        filter={isHovered ? glowFilter : undefined}
                                    />

                                    {/* Label */}
                                    <text
                                        x={node.x}
                                        y={node.y + 1}
                                        textAnchor="middle"
                                        dominantBaseline="middle"
                                        fill="white"
                                        fontSize={node.riskLevel === "high" ? 9 : 8}
                                        fontWeight="600"
                                        fontFamily="Inter, sans-serif"
                                    >
                                        {node.label.split(" ")[0]}
                                    </text>

                                    {/* Tooltip */}
                                    {isHovered && (
                                        <foreignObject
                                            x={node.x - 90}
                                            y={node.y - radius - 75}
                                            width="180"
                                            height="65"
                                            className="node-tooltip"
                                        >
                                            <div className="bg-slate-900/95 backdrop-blur-md border border-purple-500/20 rounded-lg p-2.5 text-center shadow-xl">
                                                <p className="text-xs font-semibold text-white">
                                                    {node.label}
                                                </p>
                                                <p className="text-[10px] text-slate-400">{node.id}</p>
                                                <div className="flex items-center justify-center gap-3 mt-1.5">
                                                    <span className="text-[10px] text-slate-400">
                                                        {node.transactionCount} txns
                                                    </span>
                                                    <span className="text-[10px] text-slate-400">
                                                        {formatCurrency(node.totalVolume)}
                                                    </span>
                                                </div>
                                            </div>
                                        </foreignObject>
                                    )}
                                </g>
                            );
                        })}
                    </svg>
                </div>

                {/* Legend & Stats */}
                <div className="space-y-4">
                    {/* Legend */}
                    <div className="glass-card p-4">
                        <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
                            <Info className="w-4 h-4 text-purple-400" />
                            Legend
                        </h3>
                        <div className="space-y-2.5">
                            {legendItems.map((item) => (
                                <div key={item.label} className="flex items-center gap-2.5">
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
                                        <div
                                            className="w-3.5 h-3.5 rounded-full"
                                            style={{ backgroundColor: item.color, opacity: 0.7 }}
                                        />
                                    )}
                                    <span className="text-xs text-slate-400">{item.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Network Stats */}
                    <div className="glass-card p-4">
                        <h3 className="text-sm font-semibold text-white mb-3">
                            Network Stats
                        </h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400">Total Nodes</span>
                                <span className="text-xs font-bold text-white">{nodes.length}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400">Total Edges</span>
                                <span className="text-xs font-bold text-white">{edges.length}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400">Suspicious Links</span>
                                <span className="text-xs font-bold text-red-400">
                                    {edges.filter((e) => e.isSuspicious).length}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400">High Risk Nodes</span>
                                <span className="text-xs font-bold text-red-400">
                                    {nodes.filter((n) => n.riskLevel === "high").length}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400">Clusters Found</span>
                                <span className="text-xs font-bold text-yellow-400">2</span>
                            </div>
                        </div>
                    </div>

                    {/* High Risk Accounts */}
                    <div className="glass-card p-4">
                        <h3 className="text-sm font-semibold text-white mb-3">
                            High Risk Accounts
                        </h3>
                        <div className="space-y-2">
                            {nodes
                                .filter((n) => n.riskLevel === "high")
                                .map((node) => (
                                    <div
                                        key={node.id}
                                        className="flex items-center justify-between p-2 rounded-lg bg-red-500/5 border border-red-500/10 cursor-pointer hover:border-red-500/30 transition-all"
                                        onMouseEnter={() => setHoveredNode(node.id)}
                                        onMouseLeave={() => setHoveredNode(null)}
                                    >
                                        <div>
                                            <p className="text-xs font-medium text-white">{node.label}</p>
                                            <p className="text-[10px] text-slate-500">{node.id}</p>
                                        </div>
                                        <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                                    </div>
                                ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
