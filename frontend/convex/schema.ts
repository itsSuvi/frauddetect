import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  transactions: defineTable({
    sender: v.string(),
    senderAccount: v.string(),
    receiver: v.string(),
    receiverAccount: v.string(),
    amount: v.number(),
    riskScore: v.number(),
    status: v.union(v.literal("Normal"), v.literal("Suspicious"), v.literal("Fraud")),
    timestamp: v.string(),
    category: v.string(),
    flagReasons: v.array(v.string()),
    aiExplanation: v.string(),
    suggestedAction: v.string(),
    type: v.optional(v.union(v.literal("TRANSFER"), v.literal("CASH_OUT"), v.literal("CASH_IN"), v.literal("PAYMENT"), v.literal("DEBIT"))),
    fraudDNA: v.optional(v.object({
      pattern: v.string(),
      dna_pattern_name: v.optional(v.string()),
      dna_hex: v.optional(v.string()),
      bytes: v.optional(v.array(v.number())),
      score: v.number(),
      features: v.array(v.string()),
      hash: v.string(),
    }))
  }).index("by_timestamp", ["timestamp"]),

  auditLogs: defineTable({
    timestamp: v.string(),
    event: v.string(),
    details: v.string(),
    hash: v.string(),
    previousHash: v.string(),
    status: v.union(v.literal("Flagged"), v.literal("Reviewed"), v.literal("Cleared"), v.literal("Escalated")),
    actor: v.string(),
  }).index("by_timestamp", ["timestamp"]),
});
