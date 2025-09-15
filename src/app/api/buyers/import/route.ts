import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { csvRowSchema } from "@/lib/validations";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createRateLimitMiddleware } from "@/lib/rate-limit";

// Apply rate limiting: 2 imports per minute (stricter for imports)
const rateLimitMiddleware = createRateLimitMiddleware(2, 60000);

export async function POST(request: NextRequest) {
  // Check rate limit
  const rateLimitResponse = rateLimitMiddleware(request);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { buyers } = body;

    if (!Array.isArray(buyers) || buyers.length === 0) {
      return NextResponse.json({ error: "No buyers data provided" }, { status: 400 });
    }

    if (buyers.length > 200) {
      return NextResponse.json({ error: "Maximum 200 buyers allowed per import" }, { status: 400 });
    }

    const errors: any[] = [];
    const importedBuyers: any[] = [];

    // Process buyers in a transaction
    const result = await db.$transaction(async (tx) => {
      for (const buyerData of buyers) {
        try {
          // Validate buyer data
          const validatedData = csvRowSchema.parse(buyerData);
          
          // Create buyer
          const buyer = await tx.buyer.create({
            data: {
              ...validatedData,
              ownerId: session.user.id,
              tags: validatedData.tags ? JSON.stringify(validatedData.tags) : null,
            },
          });

          // Create history entry
          await tx.buyerHistory.create({
            data: {
              buyerId: buyer.id,
              changedBy: session.user.id,
              diff: JSON.stringify({
                action: "imported",
                data: buyer,
              }),
            },
          });

          importedBuyers.push(buyer);
        } catch (error) {
          console.error("Error importing buyer:", error);
          errors.push({
            data: buyerData,
            error: error instanceof Error ? error.message : "Unknown error",
          });
        }
      }

      return { importedBuyers, errors };
    });

    return NextResponse.json({
      imported: result.importedBuyers.length,
      errors: result.errors,
    });
  } catch (error) {
    console.error("Import error:", error);
    return NextResponse.json(
      { error: "Failed to import buyers" },
      { status: 500 }
    );
  }
}