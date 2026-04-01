import { useState, useEffect, useCallback } from 'react';
import type { Transaction } from '@/lib/mock-data';

const API_BASE_URL = 'http://localhost:8000';
const MAX_DISPLAY = 12;

export function useTransactions() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchTransactions = useCallback(async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/transactions`);
            if (!response.ok) throw new Error('Failed to fetch transactions');
            const data = await response.json();
            setTransactions(data);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const injectScenario = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/inject-scenario`, {
                method: 'POST',
            });
            if (!response.ok) throw new Error('Injection failed');
            const newTxs = await response.json();
            
            // Prepend new transactions and limit to 50 (backend limit)
            setTransactions(prev => {
                const combined = [...newTxs, ...prev];
                // Keep distinct objects by id just in case
                const unique = Array.from(new Map(combined.map(item => [item.id, item])).values());
                return unique.slice(0, 50);
            });
            return newTxs;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Injection error');
            return [];
        }
    };

    // Initial fetch
    useEffect(() => {
        fetchTransactions();
    }, [fetchTransactions]);

    // Polling every 5 seconds for "Live Monitoring" feel
    useEffect(() => {
        const interval = setInterval(fetchTransactions, 5000);
        return () => clearInterval(interval);
    }, [fetchTransactions]);

    return {
        transactions,
        isLoading,
        error,
        injectScenario,
        refreshTransactions: fetchTransactions,
    };
}
