import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createRateLimitMiddleware } from "@/lib/rate-limit";

// Apply rate limiting: 5 exports per minute
const rateLimitMiddleware = createRateLimitMiddleware(5, 60000);

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const city = searchParams.get("city") || "";
    const propertyType = searchParams.get("propertyType") || "";
    const status = searchParams.get("status") || "";
    const timeline = searchParams.get("timeline") || "";

    // Build where clause
    const where: any = {};
    
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
      ];
    }
    
    if (city) where.city = city;
    if (propertyType) where.propertyType = propertyType;
    if (status) where.status = status;
    if (timeline) where.timeline = timeline;

    // Get buyers
    const buyers = await db.buyer.findMany({
      where,
      include: {
        owner: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    // Convert to CSV
    const headers = [
      "fullName",
      "email",
      "phone",
      "city",
      "propertyType",
      "bhk",
      "purpose",
      "budgetMin",
      "budgetMax",
      "timeline",
      "source",
      "status",
      "notes",
      "tags",
      "createdAt",
      "updatedAt",
    ];

    const csvContent = [
      headers.join(","),
      ...buyers.map(buyer => {
        const tags = buyer.tags ? JSON.parse(buyer.tags) : [];
        return headers.map(header => {
          let value = "";
          
          switch (header) {
            case "fullName":
              value = buyer.fullName;
              break;
            case "email":
              value = buyer.email || "";
              break;
            case "phone":
              value = buyer.phone;
              break;
            case "city":
              value = buyer.city;
              break;
            case "propertyType":
              value = buyer.propertyType;
              break;
            case "bhk":
              value = buyer.bhk || "";
              break;
            case "purpose":
              value = buyer.purpose;
              break;
            case "budgetMin":
              value = buyer.budgetMin?.toString() || "";
              break;
            case "budgetMax":
              value = buyer.budgetMax?.toString() || "";
              break;
            case "timeline":
              value = buyer.timeline;
              break;
            case "source":
              value = buyer.source;
              break;
            case "status":
              value = buyer.status;
              break;
            case "notes":
              value = buyer.notes || "";
              break;
            case "tags":
              value = tags.join(";");
              break;
            case "createdAt":
              value = buyer.createdAt;
              break;
            case "updatedAt":
              value = buyer.updatedAt;
              break;
          }

          // Escape quotes and wrap in quotes if contains comma or quotes
          if (value && (value.includes(",") || value.includes('"') || value.includes("\n"))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        }).join(",");
      }),
    ].join("\n");

    // Return CSV file
    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="buyer_leads_${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("Error exporting buyers:", error);
    return NextResponse.json(
      { error: "Failed to export buyers" },
      { status: 500 }
    );
  }
}