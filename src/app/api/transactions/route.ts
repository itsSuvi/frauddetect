import { NextResponse } from "next/server";
import { generateTransactions } from "@/lib/mock-data";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const risk = searchParams.get("risk");

    let transactions = generateTransactions();

    if (risk === "high") {
        transactions = transactions.filter((t) => t.riskScore >= 70);
    }

    return NextResponse.json({
        data: transactions,
        total: transactions.length,
        timestamp: new Date().toISOString(),
    });
}
