import { NextResponse } from "next/server";
import { generateAuditLog } from "@/lib/mock-data";

export async function GET() {
    const entries = generateAuditLog();

    return NextResponse.json({
        data: entries,
        total: entries.length,
        chainValid: true,
        timestamp: new Date().toISOString(),
    });
}
