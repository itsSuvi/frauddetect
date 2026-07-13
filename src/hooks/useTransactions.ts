import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

export function useTransactions() {
    const transactions = useQuery(api.transactions.get) || [];
    const simulateFraud = useMutation(api.transactions.simulateFraud);

    const isLoading = transactions === undefined;
    const error = null;

    const injectScenario = async () => {
        try {
            await simulateFraud();
            return []; // Return empty array or new Tx id if needed
        } catch (err) {
            console.error("Injection error:", err);
            return [];
        }
    };

    return {
        transactions,
        isLoading,
        error,
        injectScenario,
        refreshTransactions: () => {}, // No-op as Convex is realtime
        triggerSimulation: injectScenario // Alias for injectScenario if used
    };
}
