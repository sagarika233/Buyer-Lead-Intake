"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Search, Plus, Edit, Eye, Filter } from "lucide-react";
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

export default function BuyersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [cityFilter, setCityFilter] = useState(searchParams.get("city") || "");
  const [propertyTypeFilter, setPropertyTypeFilter] = useState(searchParams.get("propertyType") || "");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "");
  const [timelineFilter, setTimelineFilter] = useState(searchParams.get("timeline") || "");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const cities = ["Chandigarh", "Mohali", "Zirakpur", "Panchkula", "Other"];
  const propertyTypes = ["Apartment", "Villa", "Plot", "Office", "Retail"];
  const statuses = ["New", "Qualified", "Contacted", "Visited", "Negotiation", "Converted", "Dropped"];
  const timelines = ["ZeroToThreeMonths", "ThreeToSixMonths", "MoreThanSixMonths", "Exploring"];

  const fetchBuyers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
      });

      if (searchTerm) params.append("search", searchTerm);
      if (cityFilter) params.append("city", cityFilter);
      if (propertyTypeFilter) params.append("propertyType", propertyTypeFilter);
      if (statusFilter) params.append("status", statusFilter);
      if (timelineFilter) params.append("timeline", timelineFilter);

      const response = await fetch(`/api/buyers?${params}`);
      if (response.ok) {
        const data = await response.json();
        setBuyers(data.buyers);
        setTotalPages(data.totalPages);
        
        // Update URL with current filters
        const newParams = new URLSearchParams();
        if (searchTerm) newParams.append("search", searchTerm);
        if (cityFilter) newParams.append("city", cityFilter);
        if (propertyTypeFilter) newParams.append("propertyType", propertyTypeFilter);
        if (statusFilter) newParams.append("status", statusFilter);
        if (timelineFilter) newParams.append("timeline", timelineFilter);
        
        const newUrl = `${window.location.pathname}${newParams.toString() ? '?' + newParams.toString() : ''}`;
        window.history.replaceState({}, '', newUrl);
      }
    } catch (error) {
      console.error("Error fetching buyers:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(fetchBuyers, 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm, cityFilter, propertyTypeFilter, statusFilter, timelineFilter, page]);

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
      case "ZeroToThreeMonths": return "0-3m";
      case "ThreeToSixMonths": return "3-6m";
      case "MoreThanSixMonths": return ">6m";
      case "Exploring": return "Exploring";
      default: return timeline;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Buyer Leads</h1>
          <p className="text-gray-600 dark:text-gray-300">Manage and track your buyer leads</p>
        </div>
        <Button onClick={() => router.push("/buyers/new")}>
          <Plus className="h-4 w-4 mr-2" />
          New Lead
        </Button>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search name, phone, email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={cityFilter} onValueChange={setCityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="City" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Cities</SelectItem>
                {cities.map((city) => (
                  <SelectItem key={city} value={city}>{city}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={propertyTypeFilter} onValueChange={setPropertyTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Property Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Types</SelectItem>
                {propertyTypes.map((type) => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Statuses</SelectItem>
                {statuses.map((status) => (
                  <SelectItem key={status} value={status}>{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={timelineFilter} onValueChange={setTimelineFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Timeline" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Timelines</SelectItem>
                {timelines.map((timeline) => (
                  <SelectItem key={timeline} value={timeline}>{formatTimeline(timeline)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm("");
                setCityFilter("");
                setPropertyTypeFilter("");
                setStatusFilter("");
                setTimelineFilter("");
              }}
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Buyers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Leads List</CardTitle>
          <CardDescription>
            {buyers.length} leads found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : buyers.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No buyer leads found</p>
              <Button className="mt-4" onClick={() => router.push("/buyers/new")}>
                Create Your First Lead
              </Button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead>Property Type</TableHead>
                      <TableHead>Budget</TableHead>
                      <TableHead>Timeline</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Updated</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {buyers.map((buyer) => (
                      <TableRow key={buyer.id}>
                        <TableCell className="font-medium">
                          <div>
                            <div>{buyer.fullName}</div>
                            {buyer.email && (
                              <div className="text-sm text-gray-500">{buyer.email}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{buyer.phone}</TableCell>
                        <TableCell>{buyer.city}</TableCell>
                        <TableCell>
                          <div>
                            <div>{buyer.propertyType}</div>
                            {buyer.bhk && (
                              <div className="text-sm text-gray-500">{buyer.bhk.replace('BHK', '')} BHK</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {buyer.budgetMin || buyer.budgetMax ? (
                            <div>
                              {buyer.budgetMin && formatCurrency(buyer.budgetMin)}
                              {buyer.budgetMin && buyer.budgetMax && " - "}
                              {buyer.budgetMax && formatCurrency(buyer.budgetMax)}
                            </div>
                          ) : (
                            <span className="text-gray-500">-</span>
                          )}
                        </TableCell>
                        <TableCell>{formatTimeline(buyer.timeline)}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(buyer.status)}>
                            {buyer.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(buyer.updatedAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => router.push(`/buyers/${buyer.id}`)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => router.push(`/buyers/${buyer.id}/edit`)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-6">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() => setPage(Math.max(1, page - 1))}
                          className={page === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                      </PaginationItem>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                        <PaginationItem key={pageNum}>
                          <PaginationLink
                            onClick={() => setPage(pageNum)}
                            isActive={page === pageNum}
                          >
                            {pageNum}
                          </PaginationLink>
                        </PaginationItem>
                      ))}
                      <PaginationItem>
                        <PaginationNext
                          onClick={() => setPage(Math.min(totalPages, page + 1))}
                          className={page === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}