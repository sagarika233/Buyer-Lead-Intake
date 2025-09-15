"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Clock, User, Mail, Phone, MapPin, Home, DollarSign, Calendar, Tag, FileText } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface Buyer {
  id: string;
  fullName: string;
  email?: string;
  phone: string;
  city: string;
  propertyType: string;
  bhk?: string;
  purpose: string;
  budgetMin?: number;
  budgetMax?: number;
  timeline: string;
  source: string;
  status: string;
  notes?: string;
  tags?: string;
  ownerId: string;
  updatedAt: string;
  createdAt: string;
  owner: {
    id: string;
    email: string;
    name?: string;
  };
}

interface BuyerHistory {
  id: string;
  changedAt: string;
  diff: string;
  changedBy: {
    id: string;
    email: string;
    name?: string;
  };
}

export default function BuyerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [buyer, setBuyer] = useState<Buyer | null>(null);
  const [history, setHistory] = useState<BuyerHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBuyer = async () => {
      try {
        const response = await fetch(`/api/buyers/${params.id}`);
        if (response.ok) {
          const data = await response.json();
          setBuyer(data.buyer);
          setHistory(data.history);
        } else {
          console.error("Failed to fetch buyer");
        }
      } catch (error) {
        console.error("Error fetching buyer:", error);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchBuyer();
    }
  }, [params.id]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "New": return "bg-blue-100 text-blue-800";
      case "Qualified": return "bg-green-100 text-green-800";
      case "Contacted": return "bg-yellow-100 text-yellow-800";
      case "Visited": return "bg-purple-100 text-purple-800";
      case "Negotiation": return "bg-orange-100 text-orange-800";
      case "Converted": return "bg-emerald-100 text-emerald-800";
      case "Dropped": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const formatTimeline = (timeline: string) => {
    switch (timeline) {
      case "ZeroToThreeMonths": return "0-3 months";
      case "ThreeToSixMonths": return "3-6 months";
      case "MoreThanSixMonths": return ">6 months";
      case "Exploring": return "Exploring";
      default: return timeline;
    }
  };

  const formatBhk = (bhk?: string) => {
    if (!bhk) return "";
    return bhk.replace('BHK', '') + " BHK";
  };

  const parseTags = (tags?: string) => {
    if (!tags) return [];
    try {
      return JSON.parse(tags);
    } catch {
      return [];
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (!buyer) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Buyer not found
          </h1>
          <Button onClick={() => router.push("/buyers")}>
            Back to Buyers
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {buyer.fullName}
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Created on {new Date(buyer.createdAt).toLocaleDateString()}
            </p>
          </div>
          <Button onClick={() => router.push(`/buyers/${buyer.id}/edit`)}>
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Email:</span>
                    <span>{buyer.email || "Not provided"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Phone:</span>
                    <span className="font-medium">{buyer.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">City:</span>
                    <span>{buyer.city}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Home className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Property Type:</span>
                    <span>{buyer.propertyType}</span>
                  </div>
                  {buyer.bhk && (
                    <div className="flex items-center gap-2">
                      <Home className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-600">BHK:</span>
                      <span>{formatBhk(buyer.bhk)}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Purpose:</span>
                    <span>{buyer.purpose}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Budget & Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Budget & Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Budget Range:</span>
                  </div>
                  <div className="text-lg font-medium">
                    {buyer.budgetMin || buyer.budgetMax ? (
                      <>
                        {buyer.budgetMin && formatCurrency(buyer.budgetMin)}
                        {buyer.budgetMin && buyer.budgetMax && " - "}
                        {buyer.budgetMax && formatCurrency(buyer.budgetMax)}
                      </>
                    ) : (
                      <span className="text-gray-500">Not specified</span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Timeline:</span>
                  </div>
                  <div className="text-lg font-medium">
                    {formatTimeline(buyer.timeline)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          {buyer.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Notes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {buyer.notes}
                </p>
              </CardContent>
            </Card>
          )}

          {/* History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Recent History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {history.length === 0 ? (
                <p className="text-gray-500">No history available</p>
              ) : (
                <div className="space-y-3">
                  {history.slice(0, 5).map((entry) => {
                    let diff;
                    try {
                      diff = JSON.parse(entry.diff);
                    } catch {
                      diff = { action: "unknown" };
                    }
                    
                    return (
                      <div key={entry.id} className="border-l-2 border-gray-200 pl-4">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium">
                            {diff.action === "created" ? "Created" : "Updated"}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(entry.changedAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600">
                          By {entry.changedBy.name || entry.changedBy.email}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Card */}
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge className={getStatusColor(buyer.status)}>
                {buyer.status}
              </Badge>
            </CardContent>
          </Card>

          {/* Source Card */}
          <Card>
            <CardHeader>
              <CardTitle>Source</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-medium">{buyer.source}</p>
            </CardContent>
          </Card>

          {/* Tags */}
          {buyer.tags && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  Tags
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {parseTags(buyer.tags).map((tag: string, index: number) => (
                    <Badge key={index} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Owner Info */}
          <Card>
            <CardHeader>
              <CardTitle>Owner</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="font-medium">
                  {buyer.owner.name || buyer.owner.email}
                </p>
                <p className="text-sm text-gray-600">
                  {buyer.owner.email}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Last Updated */}
          <Card>
            <CardHeader>
              <CardTitle>Last Updated</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                {new Date(buyer.updatedAt).toLocaleDateString()}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}