import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createRateLimitMiddleware } from "@/lib/rate-limit";

// Apply rate limiting: 10 requests per minute
const rateLimitMiddleware = createRateLimitMiddleware(10, 60000);

// GET /api/buyers/[id] - Get single buyer with history
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const buyer = await db.buyer.findUnique({
      where: { id: params.id },
      include: {
        owner: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    });

    if (!buyer) {
      return NextResponse.json({ error: "Buyer not found" }, { status: 404 });
    }

    // Get history
    const history = await db.buyerHistory.findMany({
      where: { buyerId: params.id },
      include: {
        changedBy: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
      orderBy: {
        changedAt: "desc",
      },
      take: 5,
    });

    return NextResponse.json({
      buyer: {
        ...buyer,
        tags: buyer.tags ? JSON.parse(buyer.tags) : [],
      },
      history,
    });
  } catch (error) {
    console.error("Error fetching buyer:", error);
    return NextResponse.json(
      { error: "Failed to fetch buyer" },
      { status: 500 }
    );
  }
}

// PUT /api/buyers/[id] - Update buyer
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  // Check rate limit (stricter for update operations)
  const rateLimitResponse = createRateLimitMiddleware(5, 60000)(request);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { updatedAt, ...updateData } = body;

    // Check if buyer exists and user has permission
    const existingBuyer = await db.buyer.findUnique({
      where: { id: params.id },
    });

    if (!existingBuyer) {
      return NextResponse.json({ error: "Buyer not found" }, { status: 404 });
    }

    // Check ownership (admin can edit all)
    if (existingBuyer.ownerId !== session.user.id && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check for concurrent updates
    if (updatedAt && new Date(updatedAt) < new Date(existingBuyer.updatedAt)) {
      return NextResponse.json(
        { error: "Record was modified by another user. Please refresh and try again." },
        { status: 409 }
      );
    }

    // Parse tags for storage
    const processedData = {
      ...updateData,
      tags: updateData.tags ? JSON.stringify(updateData.tags) : null,
    };

    // Update buyer
    const updatedBuyer = await db.buyer.update({
      where: { id: params.id },
      data: processedData,
      include: {
        owner: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    });

    // Create history entry
    await db.buyerHistory.create({
      data: {
        buyerId: params.id,
        changedBy: session.user.id,
        diff: JSON.stringify({
          action: "updated",
          changes: updateData,
        }),
      },
    });

    return NextResponse.json({
      ...updatedBuyer,
      tags: updatedBuyer.tags ? JSON.parse(updatedBuyer.tags) : [],
    });
  } catch (error) {
    console.error("Error updating buyer:", error);
    return NextResponse.json(
      { error: "Failed to update buyer" },
      { status: 500 }
    );
  }
}

// DELETE /api/buyers/[id] - Delete buyer
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  // Check rate limit (stricter for delete operations)
  const rateLimitResponse = createRateLimitMiddleware(3, 60000)(request);
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if buyer exists and user has permission
    const existingBuyer = await db.buyer.findUnique({
      where: { id: params.id },
    });

    if (!existingBuyer) {
      return NextResponse.json({ error: "Buyer not found" }, { status: 404 });
    }

    // Check ownership (admin can delete all)
    if (existingBuyer.ownerId !== session.user.id && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Delete buyer (cascade will handle history)
    await db.buyer.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Buyer deleted successfully" });
  } catch (error) {
    console.error("Error deleting buyer:", error);
    return NextResponse.json(
      { error: "Failed to delete buyer" },
      { status: 500 }
    );
  }
}