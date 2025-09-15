import { buyerSchema, csvRowSchema } from "@/lib/validations";

describe("Validation Schemas", () => {
  describe("buyerSchema", () => {
    it("should validate a correct buyer object", () => {
      const validBuyer = {
        fullName: "John Doe",
        email: "john@example.com",
        phone: "1234567890",
        city: "Chandigarh",
        propertyType: "Apartment",
        bhk: "BHK2",
        purpose: "Buy",
        budgetMin: 5000000,
        budgetMax: 7000000,
        timeline: "ZeroToThreeMonths",
        source: "Website",
        notes: "Looking for a 2BHK apartment",
        tags: ["urgent", "premium"],
      };

      const result = buyerSchema.safeParse(validBuyer);
      expect(result.success).toBe(true);
    });

    it("should reject buyer with short fullName", () => {
      const invalidBuyer = {
        fullName: "A", // Too short
        email: "john@example.com",
        phone: "1234567890",
        city: "Chandigarh",
        propertyType: "Apartment",
        bhk: "BHK2",
        purpose: "Buy",
        budgetMin: 5000000,
        budgetMax: 7000000,
        timeline: "ZeroToThreeMonths",
        source: "Website",
      };

      const result = buyerSchema.safeParse(invalidBuyer);
      expect(result.success).toBe(false);
    });

    it("should reject buyer with invalid phone", () => {
      const invalidBuyer = {
        fullName: "John Doe",
        email: "john@example.com",
        phone: "abc", // Invalid phone
        city: "Chandigarh",
        propertyType: "Apartment",
        bhk: "BHK2",
        purpose: "Buy",
        budgetMin: 5000000,
        budgetMax: 7000000,
        timeline: "ZeroToThreeMonths",
        source: "Website",
      };

      const result = buyerSchema.safeParse(invalidBuyer);
      expect(result.success).toBe(false);
    });

    it("should reject buyer with budgetMax < budgetMin", () => {
      const invalidBuyer = {
        fullName: "John Doe",
        email: "john@example.com",
        phone: "1234567890",
        city: "Chandigarh",
        propertyType: "Apartment",
        bhk: "BHK2",
        purpose: "Buy",
        budgetMin: 7000000,
        budgetMax: 5000000, // Less than budgetMin
        timeline: "ZeroToThreeMonths",
        source: "Website",
      };

      const result = buyerSchema.safeParse(invalidBuyer);
      expect(result.success).toBe(false);
    });

    it("should require BHK for Apartment", () => {
      const invalidBuyer = {
        fullName: "John Doe",
        email: "john@example.com",
        phone: "1234567890",
        city: "Chandigarh",
        propertyType: "Apartment",
        bhk: undefined, // Missing BHK for Apartment
        purpose: "Buy",
        timeline: "ZeroToThreeMonths",
        source: "Website",
      };

      const result = buyerSchema.safeParse(invalidBuyer);
      expect(result.success).toBe(false);
    });

    it("should not require BHK for Plot", () => {
      const validBuyer = {
        fullName: "John Doe",
        email: "john@example.com",
        phone: "1234567890",
        city: "Chandigarh",
        propertyType: "Plot", // Non-residential
        bhk: undefined, // BHK not required
        purpose: "Buy",
        timeline: "ZeroToThreeMonths",
        source: "Website",
      };

      const result = buyerSchema.safeParse(validBuyer);
      expect(result.success).toBe(true);
    });
  });

  describe("csvRowSchema", () => {
    it("should validate a correct CSV row", () => {
      const validRow = {
        fullName: "John Doe",
        email: "john@example.com",
        phone: "1234567890",
        city: "Chandigarh",
        propertyType: "Apartment",
        bhk: "BHK2",
        purpose: "Buy",
        budgetMin: 5000000,
        budgetMax: 7000000,
        timeline: "ZeroToThreeMonths",
        source: "Website",
        notes: "Looking for a 2BHK apartment",
        tags: ["urgent", "premium"],
        status: "New",
      };

      const result = csvRowSchema.safeParse(validRow);
      expect(result.success).toBe(true);
    });

    it("should validate CSV row without optional fields", () => {
      const validRow = {
        fullName: "John Doe",
        phone: "1234567890",
        city: "Chandigarh",
        propertyType: "Plot",
        purpose: "Buy",
        timeline: "ZeroToThreeMonths",
        source: "Website",
      };

      const result = csvRowSchema.safeParse(validRow);
      expect(result.success).toBe(true);
    });

    it("should reject CSV row with invalid status", () => {
      const invalidRow = {
        fullName: "John Doe",
        phone: "1234567890",
        city: "Chandigarh",
        propertyType: "Plot",
        purpose: "Buy",
        timeline: "ZeroToThreeMonths",
        source: "Website",
        status: "InvalidStatus", // Invalid status
      };

      const result = csvRowSchema.safeParse(invalidRow);
      expect(result.success).toBe(false);
    });
  });
});