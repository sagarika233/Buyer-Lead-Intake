import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

interface RateLimitData {
  count: number;
  resetTime: number;
}

// Simple in-memory rate limiting store
const rateLimitStore = new Map<string, RateLimitData>();

// Clean up expired entries every minute
setInterval(() => {
  const now = Date.now();
  for (const [key, data] of rateLimitStore.entries()) {
    if (data.resetTime < now) {
      rateLimitStore.delete(key);
    }
  }
}, 60000);

export function rateLimit(request: NextRequest, limit: number = 10, windowMs: number = 60000): {
  success: boolean;
  remaining: number;
  resetTime: number;
} {
  // Get identifier (IP address or user ID if authenticated)
  let identifier = request.ip || request.headers.get("x-forwarded-for") || "unknown";
  
  // Try to get user ID from session for more accurate rate limiting
  const sessionPromise = getServerSession(authOptions);
  // Note: This won't work in the current context as getServerSession is async
  // For simplicity, we'll use IP-based rate limiting
  
  const now = Date.now();
  const windowStart = now - windowMs;
  
  let data = rateLimitStore.get(identifier);
  
  if (!data || data.resetTime < windowStart) {
    // Create new rate limit entry
    data = {
      count: 1,
      resetTime: now + windowMs,
    };
    rateLimitStore.set(identifier, data);
  } else {
    // Increment count
    data.count++;
  }
  
  const remaining = Math.max(0, limit - data.count);
  
  return {
    success: data.count <= limit,
    remaining,
    resetTime: data.resetTime,
  };
}

export function createRateLimitMiddleware(limit: number = 10, windowMs: number = 60000) {
  return function rateLimitMiddleware(request: NextRequest): Response | null {
    const rateLimitResult = rateLimit(request, limit, windowMs);
    
    if (!rateLimitResult.success) {
      return new Response(
        JSON.stringify({ 
          error: "Too many requests",
          message: "Rate limit exceeded. Please try again later.",
          retryAfter: Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000)
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "X-RateLimit-Limit": limit.toString(),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": rateLimitResult.resetTime.toString(),
            "Retry-After": Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000).toString(),
          },
        }
      );
    }
    
    // Add rate limit headers to successful responses
    request.headers.set("X-RateLimit-Limit", limit.toString());
    request.headers.set("X-RateLimit-Remaining", rateLimitResult.remaining.toString());
    request.headers.set("X-RateLimit-Reset", rateLimitResult.resetTime.toString());
    
    return null; // Continue with the request
  };
}