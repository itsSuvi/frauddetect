export interface FraudDNA {
    pattern: string;
    dna_pattern_name?: string;
    dna_hex?: string;
    bytes?: number[];
    score: number;
    features: string[];
    hash: string;
}

export interface Transaction {
    id: string;
    sender: string;
    senderAccount: string;
    receiver: string;
    receiverAccount: string;
    amount: number;
    riskScore: number;
    status: "Normal" | "Suspicious" | "Fraud";
    timestamp: string;
    category: string;
    flagReasons: string[];
    aiExplanation: string;
    suggestedAction: string;
    verified_signature_id?: string;
    // Data-driven fields (PaySim model)
    type?: "TRANSFER" | "CASH_OUT" | "CASH_IN" | "PAYMENT" | "DEBIT";
    oldbalanceOrg?: number;
    newbalanceOrig?: number;
    oldbalanceDest?: number;
    newbalanceDest?: number;
    fraudDNA?: FraudDNA;
    datasetMatch?: string; // "PaySim Dataset" / "Rule Engine" / "PaySim Dataset (Cleared)"
}

export interface NetworkNode {
    id: string;
    label: string;
    riskLevel: "low" | "medium" | "high";
    transactionCount: number;
    totalVolume: number;
    x?: number;
    y?: number;
}

export interface NetworkEdge {
    source: string;
    target: string;
    amount: number;
    isSuspicious: boolean;
}

export interface AuditEntry {
    id: string;
    timestamp: string;
    event: string;
    details: string;
    hash: string;
    previousHash: string;
    status: "Flagged" | "Reviewed" | "Cleared" | "Escalated";
    actor: string;
}

const accountNames = [
    "Alice Morgan",
    "Bob Chen",
    "Charlie Davis",
    "Diana Ross",
    "Edward Kim",
    "Fiona Wright",
    "George Park",
    "Hannah Lee",
    "Ivan Petrov",
    "Julia Santos",
    "Kevin O'Brien",
    "Laura Zhang",
    "Marcus Johnson",
    "Nina Patel",
    "Oscar Rivera",
];

const accountIds = accountNames.map(
    (_, i) => `ACC-${String(i + 1001).padStart(4, "0")}`
);

const flagReasonTemplates = [
    "Circular transfer pattern detected with {count} intermediate accounts",
    "High-frequency transactions: {count} transfers in the last 24 hours",
    "Connected to {count} previously flagged accounts",
    "Unusual transaction amount ({amount}) for this account's profile",
    "Cross-border transfer to high-risk jurisdiction",
    "Rapid fund layering detected across multiple accounts",
    "Transaction amount split into multiple sub-threshold transfers",
    "Account age less than 30 days with high transaction volume",
    "Velocity anomaly: sudden spike in outgoing transfers",
    "Recipient account linked to known money laundering network",
];

const aiExplanations = [
    "This transaction is flagged due to circular transfers and high-frequency interactions with flagged accounts. The funds originated from ACC-1003 and passed through 3 intermediary accounts before returning to the sender, a classic money laundering pattern.",
    "Analysis reveals this transaction is part of a rapid-fire sequence of 12 transfers within 6 hours, each just below the $10,000 reporting threshold. This structured transaction pattern is consistent with smurfing behavior.",
    "The recipient account (ACC-1007) has been linked to a cluster of accounts involved in a previous fraud investigation. The network analysis shows 4 degrees of connection to confirmed fraudulent entities.",
    "This sender's behavioral profile shows a significant deviation from established patterns. Typical transactions average $500, but this transfer of $47,800 is 95x the usual amount, triggering anomaly detection.",
    "Graph analysis reveals this account is a central hub in a suspicious network, connecting 8 accounts that were created within the same 48-hour window and show coordinated transaction patterns.",
    "This transaction appears to be part of a layering scheme. Funds have been moved through 5 accounts across 3 different financial institutions within 2 hours, with each transfer reducing traceability.",
];

const suggestedActions = [
    "Immediately freeze the sender account and initiate a SAR filing. Escalate to the compliance team for manual review.",
    "Place a temporary hold on the transaction and request additional verification from the sender. Monitor for the next 48 hours.",
    "Flag for manual review by the fraud investigation team. No immediate action required, but prevent further outgoing transfers.",
    "Auto-approve after enhanced due diligence. The pattern, while unusual, matches a legitimate business operations profile.",
    "Escalate to law enforcement coordination. Evidence suggests connection to an ongoing investigation.",
    "Block the transaction and notify the sender's bank. Initiate cross-institution alert protocol.",
];

const fraudDNAPatterns = [
    {
        pattern: "Layering Attack",
        features: ["High Frequency", "Multiple Accounts", "Rapid Transfers"],
    },
    {
        pattern: "Circular Flow",
        features: ["Self-Returning Funds", "Intermediary Buffers", "Coordinated Timing"],
    },
    {
        pattern: "Structuring (Smurfing)",
        features: ["Sub-threshold Amounts", "Geographic Dispersion", "Velocity Spike"],
    },
    {
        pattern: "Account Takeover",
        features: ["New Device Login", "Immediate Withdrawal", "Changed Credentials"],
    },
];

function generateTimestamp(daysAgo: number, hoursVariance: number): string {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    date.setHours(
        date.getHours() - Math.floor(Math.random() * hoursVariance),
        Math.floor(Math.random() * 60),
        Math.floor(Math.random() * 60)
    );
    return date.toISOString();
}

function generateMockHash(): string {
    const chars = "0123456789abcdef";
    let hash = "0x";
    for (let i = 0; i < 64; i++) {
        hash += chars[Math.floor(Math.random() * chars.length)];
    }
    return hash;
}

function generateFraudDNA(riskScore: number): FraudDNA | undefined {
    if (riskScore < 40) return undefined;

    const patternData = fraudDNAPatterns[Math.floor(Math.random() * fraudDNAPatterns.length)];
    return {
        pattern: patternData.pattern,
        score: riskScore,
        features: patternData.features,
        hash: generateMockHash(),
    };
}

export function generateTransactions(): Transaction[] {
    const transactions: Transaction[] = [];

    // Normal transactions
    for (let i = 0; i < 25; i++) {
        const senderIdx = Math.floor(Math.random() * accountNames.length);
        let receiverIdx = Math.floor(Math.random() * accountNames.length);
        while (receiverIdx === senderIdx)
            receiverIdx = Math.floor(Math.random() * accountNames.length);

        const riskScore = Math.floor(Math.random() * 35);
        transactions.push({
            id: `TXN-${String(1000 + i).padStart(6, "0")}`,
            sender: accountNames[senderIdx],
            senderAccount: accountIds[senderIdx],
            receiver: accountNames[receiverIdx],
            receiverAccount: accountIds[receiverIdx],
            amount: Math.floor(Math.random() * 5000) + 100,
            riskScore,
            status: "Normal",
            timestamp: generateTimestamp(Math.floor(Math.random() * 7), 24),
            category: "Standard Transfer",
            flagReasons: [],
            aiExplanation: "No anomalies detected. Transaction within normal parameters.",
            suggestedAction: "No action required.",
            fraudDNA: generateFraudDNA(riskScore),
        });
    }

    // Suspicious transactions
    for (let i = 0; i < 12; i++) {
        const senderIdx = Math.floor(Math.random() * 8);
        let receiverIdx = Math.floor(Math.random() * 8);
        while (receiverIdx === senderIdx)
            receiverIdx = Math.floor(Math.random() * 8);

        const riskScore = Math.floor(Math.random() * 30) + 40;
        transactions.push({
            id: `TXN-${String(2000 + i).padStart(6, "0")}`,
            sender: accountNames[senderIdx],
            senderAccount: accountIds[senderIdx],
            receiver: accountNames[receiverIdx],
            receiverAccount: accountIds[receiverIdx],
            amount: Math.floor(Math.random() * 20000) + 5000,
            riskScore,
            status: "Suspicious",
            timestamp: generateTimestamp(Math.floor(Math.random() * 3), 12),
            category: "Flagged Transfer",
            flagReasons: flagReasonTemplates
                .sort(() => Math.random() - 0.5)
                .slice(0, 2)
                .map((r) =>
                    r
                        .replace("{count}", String(Math.floor(Math.random() * 8) + 2))
                        .replace("{amount}", `$${(Math.floor(Math.random() * 50) + 10) * 1000}`)
                ),
            aiExplanation: aiExplanations[Math.floor(Math.random() * aiExplanations.length)],
            suggestedAction: suggestedActions[Math.floor(Math.random() * suggestedActions.length)],
            fraudDNA: generateFraudDNA(riskScore),
        });
    }

    // Fraud transactions (including circular patterns)
    // Circular: Alice -> Bob -> Charlie -> Alice
    const circularTimestamp = generateTimestamp(0, 6);
    transactions.push(
        {
            id: "TXN-003001",
            sender: "Alice Morgan",
            senderAccount: "ACC-1001",
            receiver: "Bob Chen",
            receiverAccount: "ACC-1002",
            amount: 45000,
            riskScore: 92,
            status: "Fraud",
            timestamp: circularTimestamp,
            category: "Circular Transfer",
            flagReasons: [
                "Circular transfer pattern detected with 3 intermediate accounts",
                "Connected to 5 previously flagged accounts",
                "Transaction amount split into multiple sub-threshold transfers",
            ],
            aiExplanation: aiExplanations[0],
            suggestedAction: suggestedActions[0],
            fraudDNA: generateFraudDNA(92),
        },
        {
            id: "TXN-003002",
            sender: "Bob Chen",
            senderAccount: "ACC-1002",
            receiver: "Charlie Davis",
            receiverAccount: "ACC-1003",
            amount: 44500,
            riskScore: 88,
            status: "Fraud",
            timestamp: circularTimestamp,
            category: "Circular Transfer",
            flagReasons: [
                "Part of circular transfer chain (2/3)",
                "High-frequency transactions: 8 transfers in the last 24 hours",
                "Rapid fund layering detected across multiple accounts",
            ],
            aiExplanation: aiExplanations[5],
            suggestedAction: suggestedActions[5],
            fraudDNA: generateFraudDNA(88),
        },
        {
            id: "TXN-003003",
            sender: "Charlie Davis",
            senderAccount: "ACC-1003",
            receiver: "Alice Morgan",
            receiverAccount: "ACC-1001",
            amount: 43800,
            riskScore: 95,
            status: "Fraud",
            timestamp: circularTimestamp,
            category: "Circular Transfer",
            flagReasons: [
                "Circular transfer pattern completed — funds returned to origin",
                "Connected to 5 previously flagged accounts",
                "Velocity anomaly: sudden spike in outgoing transfers",
            ],
            aiExplanation: aiExplanations[0],
            suggestedAction: suggestedActions[0],
            fraudDNA: generateFraudDNA(95),
        }
    );

    // High-risk cluster fraud
    for (let i = 0; i < 8; i++) {
        const senderIdx = Math.floor(Math.random() * 5);
        let receiverIdx = Math.floor(Math.random() * 5);
        while (receiverIdx === senderIdx)
            receiverIdx = Math.floor(Math.random() * 5);

        const riskScore = Math.floor(Math.random() * 15) + 80;
        transactions.push({
            id: `TXN-${String(4000 + i).padStart(6, "0")}`,
            sender: accountNames[senderIdx],
            senderAccount: accountIds[senderIdx],
            receiver: accountNames[receiverIdx],
            receiverAccount: accountIds[receiverIdx],
            amount: Math.floor(Math.random() * 80000) + 20000,
            riskScore,
            status: "Fraud",
            timestamp: generateTimestamp(Math.floor(Math.random() * 2), 6),
            category: "High-Risk Cluster",
            flagReasons: flagReasonTemplates
                .sort(() => Math.random() - 0.5)
                .slice(0, 3)
                .map((r) =>
                    r
                        .replace("{count}", String(Math.floor(Math.random() * 10) + 3))
                        .replace("{amount}", `$${(Math.floor(Math.random() * 90) + 10) * 1000}`)
                ),
            aiExplanation: aiExplanations[Math.floor(Math.random() * aiExplanations.length)],
            suggestedAction: suggestedActions[Math.floor(Math.random() * suggestedActions.length)],
            fraudDNA: generateFraudDNA(riskScore),
        });
    }

    return transactions.sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
}

export function generateNetworkData(): {
    nodes: NetworkNode[];
    edges: NetworkEdge[];
} {
    const nodes: NetworkNode[] = accountNames.slice(0, 12).map((name, i) => ({
        id: accountIds[i],
        label: name,
        riskLevel: i < 3 ? "high" : i < 7 ? "medium" : "low",
        transactionCount: Math.floor(Math.random() * 50) + 5,
        totalVolume: Math.floor(Math.random() * 500000) + 10000,
    }));

    const edges: NetworkEdge[] = [
        // Circular cluster (highlighted)
        { source: "ACC-1001", target: "ACC-1002", amount: 45000, isSuspicious: true },
        { source: "ACC-1002", target: "ACC-1003", amount: 44500, isSuspicious: true },
        { source: "ACC-1003", target: "ACC-1001", amount: 43800, isSuspicious: true },
        // High-risk connections
        { source: "ACC-1001", target: "ACC-1004", amount: 28000, isSuspicious: true },
        { source: "ACC-1004", target: "ACC-1005", amount: 15000, isSuspicious: true },
        { source: "ACC-1003", target: "ACC-1005", amount: 32000, isSuspicious: true },
        // Normal connections
        { source: "ACC-1006", target: "ACC-1007", amount: 5000, isSuspicious: false },
        { source: "ACC-1007", target: "ACC-1008", amount: 3200, isSuspicious: false },
        { source: "ACC-1008", target: "ACC-1009", amount: 7500, isSuspicious: false },
        { source: "ACC-1009", target: "ACC-1010", amount: 2100, isSuspicious: false },
        { source: "ACC-1010", target: "ACC-1011", amount: 4400, isSuspicious: false },
        { source: "ACC-1006", target: "ACC-1012", amount: 6100, isSuspicious: false },
        { source: "ACC-1011", target: "ACC-1012", amount: 1800, isSuspicious: false },
        // Cross-cluster connections
        { source: "ACC-1005", target: "ACC-1007", amount: 9800, isSuspicious: false },
        { source: "ACC-1004", target: "ACC-1009", amount: 12000, isSuspicious: false },
    ];

    return { nodes, edges };
}

export function generateAuditLog(): AuditEntry[] {
    const events = [
        { event: "Transaction flagged by AI engine", status: "Flagged" as const },
        { event: "Risk score updated for account cluster", status: "Flagged" as const },
        { event: "Manual review completed by analyst", status: "Reviewed" as const },
        { event: "Transaction cleared after investigation", status: "Cleared" as const },
        { event: "Suspicious pattern escalated to compliance", status: "Escalated" as const },
        { event: "Circular transfer pattern detected", status: "Flagged" as const },
        { event: "Account frozen pending investigation", status: "Escalated" as const },
        { event: "SAR filing initiated", status: "Escalated" as const },
        { event: "Cross-institution alert received", status: "Flagged" as const },
        { event: "Investigation closed — false positive", status: "Cleared" as const },
        { event: "Network graph anomaly detected", status: "Flagged" as const },
        { event: "Compliance review completed", status: "Reviewed" as const },
        { event: "Account activity normalized", status: "Cleared" as const },
        { event: "High-risk cluster identified", status: "Flagged" as const },
        { event: "Law enforcement report submitted", status: "Escalated" as const },
    ];

    const actors = [
        "AI Engine v2.4",
        "Analyst: Sarah K.",
        "System Auto-Review",
        "Compliance Officer: James T.",
        "AI Engine v2.4",
        "Analyst: Mike R.",
        "System Auto-Review",
    ];

    let prevHash = generateMockHash();
    const entries: AuditEntry[] = [];

    for (let i = 0; i < 20; i++) {
        const currentHash = generateMockHash();
        const eventData = events[i % events.length];

        entries.push({
            id: `AUD-${String(i + 1).padStart(4, "0")}`,
            timestamp: generateTimestamp(Math.floor(i / 3), 8),
            event: eventData.event,
            details: `Related to transaction TXN-${String(
                1000 + Math.floor(Math.random() * 4000)
            ).padStart(6, "0")}`,
            hash: currentHash,
            previousHash: prevHash,
            status: eventData.status,
            actor: actors[i % actors.length],
        });

        prevHash = currentHash;
    }

    return entries.sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
}

export function generateNewFraudTransaction(): Transaction {
    const senderIdx = Math.floor(Math.random() * 5);
    let receiverIdx = Math.floor(Math.random() * 5);
    while (receiverIdx === senderIdx)
        receiverIdx = Math.floor(Math.random() * 5);

    const riskScore = Math.floor(Math.random() * 15) + 85;
    return {
        id: `TXN-${String(5000 + Math.floor(Math.random() * 1000)).padStart(6, "0")}`,
        sender: accountNames[senderIdx],
        senderAccount: accountIds[senderIdx],
        receiver: accountNames[receiverIdx],
        receiverAccount: accountIds[receiverIdx],
        amount: Math.floor(Math.random() * 100000) + 25000,
        riskScore,
        status: "Fraud",
        timestamp: new Date().toISOString(),
        category: "Simulated Fraud",
        flagReasons: [
            "SIMULATED: Injected fraud transaction for demonstration",
            "Circular transfer pattern detected with 4 intermediate accounts",
            "Connected to 7 previously flagged accounts",
        ],
        aiExplanation:
            "🚨 SIMULATED FRAUD ALERT: This transaction was injected to demonstrate real-time fraud detection capabilities. In a production system, this would trigger immediate account freezing and compliance notifications. The AI engine detected anomalous patterns consistent with money laundering typologies.",
        suggestedAction:
            "Immediately freeze all connected accounts. Initiate SAR filing and notify law enforcement coordination desk. Priority: CRITICAL.",
        fraudDNA: generateFraudDNA(riskScore),
    };
}

// Chart data generators
export function generateTransactionVolumeData() {
    const data = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        data.push({
            date: date.toLocaleDateString("en-US", { weekday: "short" }),
            total: Math.floor(Math.random() * 200) + 300,
            suspicious: Math.floor(Math.random() * 30) + 10,
            fraud: Math.floor(Math.random() * 15) + 2,
        });
    }
    return data;
}

export function generateRiskDistribution() {
    return [
        { name: "Low Risk", value: 58, fill: "#10b981" },
        { name: "Medium Risk", value: 27, fill: "#f59e0b" },
        { name: "High Risk", value: 15, fill: "#ef4444" },
    ];
}

export function generateHourlyActivity() {
    const data = [];
    for (let i = 0; i < 24; i++) {
        data.push({
            hour: `${String(i).padStart(2, "0")}:00`,
            transactions: Math.floor(Math.random() * 50) + 10,
            alerts: Math.floor(Math.random() * 8),
        });
    }
    return data;
}
