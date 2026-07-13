import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Helper to generate a mock hash for audit logs
function generateMockHash(): string {
  const chars = "0123456789abcdef";
  let hash = "0x";
  for (let i = 0; i < 64; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }
  return hash;
}

export const get = query({
  args: {},
  handler: async (ctx) => {
    // Return all transactions sorted by timestamp descending
    const transactions = await ctx.db.query("transactions").withIndex("by_timestamp").order("desc").take(50);
    // Add _id as id for frontend compatibility
    return transactions.map(t => ({ ...t, id: t._id }));
  },
});

export const add = mutation({
  args: {
    sender: v.string(),
    senderAccount: v.string(),
    receiver: v.string(),
    receiverAccount: v.string(),
    amount: v.number(),
    type: v.union(v.literal("TRANSFER"), v.literal("CASH_OUT"), v.literal("CASH_IN"), v.literal("PAYMENT"), v.literal("DEBIT")),
  },
  handler: async (ctx, args) => {
    // 1. Simple rule-based AI simulation
    let riskScore = Math.floor(Math.random() * 20); // base risk 0-19
    let status: "Normal" | "Suspicious" | "Fraud" = "Normal";
    const flagReasons: string[] = [];
    
    // Rule: High amount
    if (args.amount > 50000) {
      riskScore += 50;
      flagReasons.push("Extremely high transaction amount");
    } else if (args.amount > 10000) {
      riskScore += 20;
      flagReasons.push("Unusual transaction amount for this profile");
    }

    // Rule: Suspicious type
    if (args.type === "CASH_OUT") {
      riskScore += 15;
    }

    // Assign status
    if (riskScore >= 70) {
      status = "Fraud";
    } else if (riskScore >= 40) {
      status = "Suspicious";
    }

    let aiExplanation = "No anomalies detected. Transaction within normal parameters.";
    let category = "Standard Transfer";
    
    if (status === "Fraud") {
      aiExplanation = "🚨 FRAUD ALERT: High risk transaction detected. The rules engine identified anomalous parameters.";
      category = "High-Risk Transfer";
    } else if (status === "Suspicious") {
      aiExplanation = "Warning: The transaction triggers several low-confidence alert thresholds.";
      category = "Flagged Transfer";
    }

    // Insert transaction
    const timestamp = new Date().toISOString();
    const txId = await ctx.db.insert("transactions", {
      sender: args.sender,
      senderAccount: args.senderAccount,
      receiver: args.receiver,
      receiverAccount: args.receiverAccount,
      amount: args.amount,
      type: args.type,
      riskScore,
      status,
      timestamp,
      category,
      flagReasons,
      aiExplanation,
      suggestedAction: status === "Fraud" ? "Freeze account immediately" : "Monitor account closely",
    });

    // Create Audit Log
    const logs = await ctx.db.query("auditLogs").withIndex("by_timestamp").order("desc").take(1);
    const prevHash = logs.length > 0 ? logs[0].hash : generateMockHash();

    await ctx.db.insert("auditLogs", {
      timestamp,
      event: status === "Fraud" ? "Transaction flagged as Fraud" : "Transaction processed",
      details: `Related to transaction ${txId}`,
      hash: generateMockHash(),
      previousHash: prevHash,
      status: status === "Fraud" ? "Flagged" : "Cleared",
      actor: "Rules Engine v1.0"
    });

    return txId;
  }
});

export const simulateFraud = mutation({
  args: {},
  handler: async (ctx) => {
    // Generate a highly suspicious transaction
    const timestamp = new Date().toISOString();
    const riskScore = Math.floor(Math.random() * 10) + 90; // 90-99
    
    const txId = await ctx.db.insert("transactions", {
      sender: "SIMULATED SENDER",
      senderAccount: `ACC-${Math.floor(Math.random() * 9000) + 1000}`,
      receiver: "SIMULATED TARGET",
      receiverAccount: `ACC-${Math.floor(Math.random() * 9000) + 1000}`,
      amount: Math.floor(Math.random() * 80000) + 20000,
      riskScore,
      status: "Fraud",
      timestamp,
      category: "Simulated Fraud",
      flagReasons: [
        "SIMULATED: Injected fraud transaction for demonstration",
        "Velocity anomaly: sudden spike in transfers",
      ],
      aiExplanation: "🚨 SIMULATED FRAUD ALERT: This transaction was injected to demonstrate real-time fraud detection. Immediate account freezing required.",
      suggestedAction: "Freeze all connected accounts. Initiate SAR filing.",
    });

    // Create Audit Log
    const logs = await ctx.db.query("auditLogs").withIndex("by_timestamp").order("desc").take(1);
    const prevHash = logs.length > 0 ? logs[0].hash : generateMockHash();

    await ctx.db.insert("auditLogs", {
      timestamp,
      event: "High-risk cluster identified (Simulated)",
      details: `Related to transaction ${txId}`,
      hash: generateMockHash(),
      previousHash: prevHash,
      status: "Flagged",
      actor: "System Auto-Review"
    });

    return txId;
  }
});
