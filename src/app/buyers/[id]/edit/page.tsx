"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Save, Plus, X } from "lucide-react";
import { buyerUpdateSchema, BuyerUpdate } from "@/lib/validations";
import { toast } from "sonner";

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
  tags?: string[];
  ownerId: string;
  updatedAt: string;
  createdAt: string;
}

export default function EditBuyerPage() {
  const params = useParams();
  const router = useRouter();
  const [buyer, setBuyer] = useState<Buyer | null>(null);
  const [formData, setFormData] = useState<Partial<Buyer>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [newTag, setNewTag] = useState("");

  const cities = ["Chandigarh", "Mohali", "Zirakpur", "Panchkula", "Other"];
  const propertyTypes = ["Apartment", "Villa", "Plot", "Office", "Retail"];
  const bhkOptions = ["Studio", "BHK1", "BHK2", "BHK3", "BHK4"];
  const purposes = ["Buy", "Rent"];
  const timelines = ["ZeroToThreeMonths", "ThreeToSixMonths", "MoreThanSixMonths", "Exploring"];
  const sources = ["Website", "Referral", "WalkIn", "Call", "Other"];
  const statuses = ["New", "Qualified", "Contacted", "Visited", "Negotiation", "Converted", "Dropped"];

  useEffect(() => {
    const fetchBuyer = async () => {
      try {
        const response = await fetch(`/api/buyers/${params.id}`);
        if (response.ok) {
          const data = await response.json();
          setBuyer(data.buyer);
          setFormData(data.buyer);
        } else {
          toast.error("Failed to fetch buyer");
          router.push("/buyers");
        }
      } catch (error) {
        console.error("Error fetching buyer:", error);
        toast.error("Failed to fetch buyer");
        router.push("/buyers");
      } finally {
        setIsLoading(false);
      }
    };

    if (params.id) {
      fetchBuyer();
    }
  }, [params.id, router]);

  const handleInputChange = (field: keyof Buyer, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when field is changed
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags?.includes(newTag.trim())) {
      handleInputChange("tags", [...(formData.tags || []), newTag.trim()]);
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    handleInputChange("tags", (formData.tags || []).filter(tag => tag !== tagToRemove));
  };

  const validateForm = () => {
    if (!buyer) return false;
    
    try {
      buyerUpdateSchema.parse({
        ...formData,
        id: buyer.id,
        updatedAt: new Date(buyer.updatedAt),
      });
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof Error) {
        const fieldErrors: Record<string, string> = {};
        // Parse Zod error messages
        const errorMatch = error.message.match(/"([^"]+)":\s*([^,]+)/g);
        if (errorMatch) {
          errorMatch.forEach(match => {
            const [, field, message] = match.match(/"([^"]+)":\s*([^,]+)/) || [];
            fieldErrors[field] = message;
          });
        }
        setErrors(fieldErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!buyer || !validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/buyers/${buyer.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          updatedAt: buyer.updatedAt,
        }),
      });

      if (response.ok) {
        toast.success("Buyer lead updated successfully!");
        router.push(`/buyers/${buyer.id}`);
      } else {
        const error = await response.json();
        if (response.status === 409) {
          toast.error("Record was modified by another user. Please refresh and try again.");
        } else {
          toast.error(error.message || "Failed to update buyer lead");
        }
      }
    } catch (error) {
      console.error("Error updating buyer:", error);
      toast.error("Failed to update buyer lead");
    } finally {
      setIsSubmitting(false);
    }
  };

  const showBhkField = formData.propertyType === "Apartment" || formData.propertyType === "Villa";

  if (isLoading) {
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Edit Buyer Lead</h1>
        <p className="text-gray-600 dark:text-gray-300">Update buyer lead information</p>
      </div>

      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Buyer Information</CardTitle>
          <CardDescription>
            Update the details for this buyer lead
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  value={formData.fullName || ""}
                  onChange={(e) => handleInputChange("fullName", e.target.value)}
                  placeholder="Enter full name"
                  className={errors.fullName ? "border-red-500" : ""}
                />
                {errors.fullName && (
                  <p className="text-sm text-red-500">{errors.fullName}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email || ""}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="Enter email address"
                  className={errors.email ? "border-red-500" : ""}
                />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email}</p>
                )}
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  value={formData.phone || ""}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  placeholder="Enter phone number"
                  className={errors.phone ? "border-red-500" : ""}
                />
                {errors.phone && (
                  <p className="text-sm text-red-500">{errors.phone}</p>
                )}
              </div>

              {/* City */}
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Select
                  value={formData.city || ""}
                  onValueChange={(value) => handleInputChange("city", value)}
                >
                  <SelectTrigger className={errors.city ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.city && (
                  <p className="text-sm text-red-500">{errors.city}</p>
                )}
              </div>

              {/* Property Type */}
              <div className="space-y-2">
                <Label htmlFor="propertyType">Property Type *</Label>
                <Select
                  value={formData.propertyType || ""}
                  onValueChange={(value) => {
                    handleInputChange("propertyType", value);
                    // Clear BHK if property type changes to non-residential
                    if (value !== "Apartment" && value !== "Villa") {
                      handleInputChange("bhk", undefined);
                    }
                  }}
                >
                  <SelectTrigger className={errors.propertyType ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select property type" />
                  </SelectTrigger>
                  <SelectContent>
                    {propertyTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.propertyType && (
                  <p className="text-sm text-red-500">{errors.propertyType}</p>
                )}
              </div>

              {/* BHK (conditional) */}
              {showBhkField && (
                <div className="space-y-2">
                  <Label htmlFor="bhk">BHK *</Label>
                  <Select
                    value={formData.bhk || ""}
                    onValueChange={(value) => handleInputChange("bhk", value)}
                  >
                    <SelectTrigger className={errors.bhk ? "border-red-500" : ""}>
                      <SelectValue placeholder="Select BHK" />
                    </SelectTrigger>
                    <SelectContent>
                      {bhkOptions.map((bhk) => (
                        <SelectItem key={bhk} value={bhk}>
                          {bhk.replace('BHK', '')} BHK
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.bhk && (
                    <p className="text-sm text-red-500">{errors.bhk}</p>
                  )}
                </div>
              )}

              {/* Purpose */}
              <div className="space-y-2">
                <Label htmlFor="purpose">Purpose *</Label>
                <Select
                  value={formData.purpose || ""}
                  onValueChange={(value) => handleInputChange("purpose", value)}
                >
                  <SelectTrigger className={errors.purpose ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select purpose" />
                  </SelectTrigger>
                  <SelectContent>
                    {purposes.map((purpose) => (
                      <SelectItem key={purpose} value={purpose}>
                        {purpose}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.purpose && (
                  <p className="text-sm text-red-500">{errors.purpose}</p>
                )}
              </div>

              {/* Timeline */}
              <div className="space-y-2">
                <Label htmlFor="timeline">Timeline *</Label>
                <Select
                  value={formData.timeline || ""}
                  onValueChange={(value) => handleInputChange("timeline", value)}
                >
                  <SelectTrigger className={errors.timeline ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select timeline" />
                  </SelectTrigger>
                  <SelectContent>
                    {timelines.map((timeline) => (
                      <SelectItem key={timeline} value={timeline}>
                        {timeline === "ZeroToThreeMonths" ? "0-3 months" :
                         timeline === "ThreeToSixMonths" ? "3-6 months" :
                         timeline === "MoreThanSixMonths" ? ">6 months" :
                         timeline}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.timeline && (
                  <p className="text-sm text-red-500">{errors.timeline}</p>
                )}
              </div>

              {/* Source */}
              <div className="space-y-2">
                <Label htmlFor="source">Source *</Label>
                <Select
                  value={formData.source || ""}
                  onValueChange={(value) => handleInputChange("source", value)}
                >
                  <SelectTrigger className={errors.source ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent>
                    {sources.map((source) => (
                      <SelectItem key={source} value={source}>
                        {source}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.source && (
                  <p className="text-sm text-red-500">{errors.source}</p>
                )}
              </div>

              {/* Status */}
              <div className="space-y-2">
                <Label htmlFor="status">Status *</Label>
                <Select
                  value={formData.status || ""}
                  onValueChange={(value) => handleInputChange("status", value)}
                >
                  <SelectTrigger className={errors.status ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.status && (
                  <p className="text-sm text-red-500">{errors.status}</p>
                )}
              </div>

              {/* Budget Min */}
              <div className="space-y-2">
                <Label htmlFor="budgetMin">Budget Min (₹)</Label>
                <Input
                  id="budgetMin"
                  type="number"
                  value={formData.budgetMin || ""}
                  onChange={(e) => handleInputChange("budgetMin", e.target.value ? parseInt(e.target.value) : undefined)}
                  placeholder="Enter minimum budget"
                  className={errors.budgetMin ? "border-red-500" : ""}
                />
                {errors.budgetMin && (
                  <p className="text-sm text-red-500">{errors.budgetMin}</p>
                )}
              </div>

              {/* Budget Max */}
              <div className="space-y-2">
                <Label htmlFor="budgetMax">Budget Max (₹)</Label>
                <Input
                  id="budgetMax"
                  type="number"
                  value={formData.budgetMax || ""}
                  onChange={(e) => handleInputChange("budgetMax", e.target.value ? parseInt(e.target.value) : undefined)}
                  placeholder="Enter maximum budget"
                  className={errors.budgetMax ? "border-red-500" : ""}
                />
                {errors.budgetMax && (
                  <p className="text-sm text-red-500">{errors.budgetMax}</p>
                )}
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes || ""}
                onChange={(e) => handleInputChange("notes", e.target.value)}
                placeholder="Enter any additional notes"
                rows={3}
                className={errors.notes ? "border-red-500" : ""}
              />
              {errors.notes && (
                <p className="text-sm text-red-500">{errors.notes}</p>
              )}
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  id="tags"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="Add a tag"
                  onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                />
                <Button type="button" onClick={addTag} size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {formData.tags && formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                      {tag}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeTag(tag)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Hidden field for concurrency check */}
            <input
              type="hidden"
              name="updatedAt"
              value={buyer.updatedAt}
            />

            {/* Submit Button */}
            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                <Save className="h-4 w-4 mr-2" />
                {isSubmitting ? "Updating..." : "Update Buyer Lead"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}