import { useState, useEffect, useRef } from 'react';
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export interface GraphNode {
    id: string;
    label: string;
    risk_level: "SAFE" | "WARNING" | "CRITICAL";
    x?: number;
    y?: number;
    vx?: number;
    vy?: number;
    fx?: number;
    fy?: number;
    city?: string;
    cx?: number;
    cy?: number;
}

export interface GraphLink {
    source: string | GraphNode;
    target: string | GraphNode;
    is_fraud: boolean;
    amount: number;
    tx_id: string;
}

export interface GraphData {
    nodes: GraphNode[];
    links: GraphLink[];
}

function getIndianLocation(accountId: string) {
    let hashVal = 0;
    for (let i = 0; i < accountId.length; i++) {
        hashVal += accountId.charCodeAt(i);
    }
    const cities = [
        { city: "New Delhi", cx: -20, cy: -120 },
        { city: "Mumbai", cx: -80, cy: 20 },
        { city: "Bengaluru", cx: -30, cy: 120 },
        { city: "Chennai", cx: 10, cy: 130 },
        { city: "Kolkata", cx: 90, cy: -40 },
        { city: "Hyderabad", cx: 0, cy: 60 },
        { city: "Ahmedabad", cx: -70, cy: -30 },
        { city: "Pune", cx: -60, cy: 30 }
    ];
    const base = cities[hashVal % cities.length];
    const jitterX = (hashVal % 40) - 20;
    const jitterY = ((Math.floor(hashVal / 2)) % 40) - 20;
    return { city: base.city, cx: base.cx + jitterX, cy: base.cy + jitterY };
}

export function useLiveGraph() {
    const transactions = useQuery(api.transactions.get);
    const [graphData, setGraphData] = useState<GraphData>({ nodes: [], links: [] });
    const currentDataRef = useRef<GraphData>({ nodes: [], links: [] });

    useEffect(() => {
        if (!transactions || !transactions.length) return;

        const nodesDict: Record<string, GraphNode> = {};
        const links: GraphLink[] = [];

        transactions.slice(0, 150).forEach(tx => {
            const risk = tx.status === "Fraud" ? "CRITICAL" : tx.status === "Suspicious" ? "WARNING" : "SAFE";

            // Sender
            if (!nodesDict[tx.senderAccount]) {
                const loc = getIndianLocation(tx.senderAccount);
                nodesDict[tx.senderAccount] = { id: tx.senderAccount, label: tx.sender, risk_level: risk, city: loc.city, cx: loc.cx, cy: loc.cy };
            } else {
                if (risk === "CRITICAL") nodesDict[tx.senderAccount].risk_level = "CRITICAL";
                else if (risk === "WARNING" && nodesDict[tx.senderAccount].risk_level !== "CRITICAL") nodesDict[tx.senderAccount].risk_level = "WARNING";
            }

            // Receiver
            if (!nodesDict[tx.receiverAccount]) {
                const loc = getIndianLocation(tx.receiverAccount);
                nodesDict[tx.receiverAccount] = { id: tx.receiverAccount, label: tx.receiver, risk_level: risk, city: loc.city, cx: loc.cx, cy: loc.cy };
            } else {
                if (risk === "CRITICAL") nodesDict[tx.receiverAccount].risk_level = "CRITICAL";
                else if (risk === "WARNING" && nodesDict[tx.receiverAccount].risk_level !== "CRITICAL") nodesDict[tx.receiverAccount].risk_level = "WARNING";
            }

            // Link
            links.push({
                source: tx.senderAccount,
                target: tx.receiverAccount,
                is_fraud: tx.status === "Fraud",
                amount: tx.amount,
                tx_id: tx.id as string
            });
        });

        const newNodesRaw = Object.values(nodesDict);
        const existingNodesMap = new Map(currentDataRef.current.nodes.map(n => [n.id, n]));

        const mergedNodes = newNodesRaw.map(newNode => {
            const existingNode = existingNodesMap.get(newNode.id);
            if (existingNode) {
                existingNode.risk_level = newNode.risk_level;
                existingNode.city = newNode.city;
                existingNode.cx = newNode.cx;
                existingNode.cy = newNode.cy;
                return existingNode;
            }
            return newNode;
        });

        const newGraphData = { nodes: mergedNodes, links };
        currentDataRef.current = newGraphData;
        setGraphData(newGraphData);
        
    }, [transactions]);

    return {
        graphData,
        isLoading: !transactions || transactions.length === 0,
        error: null
    };
}
