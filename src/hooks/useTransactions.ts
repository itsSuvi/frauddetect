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
            setTransactions(data.slice(0, MAX_DISPLAY));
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
            
            // Prepend new transactions and limit to MAX_DISPLAY
            setTransactions(prev => [...newTxs, ...prev].slice(0, MAX_DISPLAY));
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
