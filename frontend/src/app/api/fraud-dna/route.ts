import { NextResponse } from "next/server";
import { generateNewFraudTransaction } from "@/lib/mock-data";

export async function GET() {
    // Simulate a slight delay for "AI processing"
    await new Promise((resolve) => setTimeout(resolve, 800));

    const transaction = generateNewFraudTransaction();
    
    return NextResponse.json({
        id: transaction.id,
        dna: transaction.fraudDNA,
        timestamp: new Date().toISOString(),
        status: "success",
    });
}
