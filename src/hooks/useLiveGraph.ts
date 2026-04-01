import { useState, useEffect, useCallback, useRef } from 'react';

const API_BASE_URL = 'http://localhost:8000';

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

export function useLiveGraph(pollingInterval = 3000) {
    const [graphData, setGraphData] = useState<GraphData>({ nodes: [], links: [] });
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Keep track of node IDs we currently have so we don't drop physics state
    const currentDataRef = useRef<GraphData>({ nodes: [], links: [] });

    const fetchGraphData = useCallback(async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/transactions/graph-data`);
            if (!response.ok) throw new Error('Failed to fetch graph data');
            const data: GraphData = await response.json();

            // Intelligent Merging:
            // We want to keep existing nodes' object references so the physics engine doesn't reset them.
            // We just update their properties (like risk_level) or add new ones.
            
            const existingNodesMap = new Map(currentDataRef.current.nodes.map(n => [n.id, n]));
            
            const mergedNodes = data.nodes.map(newNode => {
                const existingNode = existingNodesMap.get(newNode.id);
                if (existingNode) {
                    // Update risk level but preserve x, y, vx, vy for physics
                    existingNode.risk_level = newNode.risk_level;
                    existingNode.city = newNode.city;
                    existingNode.cx = newNode.cx;
                    existingNode.cy = newNode.cy;
                    return existingNode;
                }
                return newNode; // New node drops in
            });

            // Links can generally be wholly replaced or matched by id
            // react-force-graph reconstructs links based on source/target ids
            const newGraphData = {
                nodes: mergedNodes,
                links: data.links
            };

            currentDataRef.current = newGraphData;
            setGraphData(newGraphData);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        // Initial fetch
        fetchGraphData();

        // Polling loop
        const interval = setInterval(fetchGraphData, pollingInterval);
        return () => clearInterval(interval);
    }, [fetchGraphData, pollingInterval]);

    return {
        graphData,
        isLoading,
        error
    };
}
