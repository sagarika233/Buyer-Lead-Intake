"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Upload, Download, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { csvRowSchema, CSVRow } from "@/lib/validations";
import { toast } from "sonner";

interface ImportError {
  row: number;
  message: string;
  data?: any;
}

export default function ImportBuyersPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importResults, setImportResults] = useState<{
    successful: number;
    failed: number;
    errors: ImportError[];
  } | null>(null);

  const sampleData = [
    {
      fullName: "John Doe",
      email: "john@example.com",
      phone: "1234567890",
      city: "Chandigarh",
      propertyType: "Apartment",
      bhk: "BHK2",
      purpose: "Buy",
      budgetMin: "5000000",
      budgetMax: "7000000",
      timeline: "ZeroToThreeMonths",
      source: "Website",
      notes: "Looking for a 2BHK apartment in Chandigarh",
      tags: "urgent,premium",
      status: "New"
    },
    {
      fullName: "Jane Smith",
      email: "jane@example.com",
      phone: "9876543210",
      city: "Mohali",
      propertyType: "Villa",
      bhk: "BHK3",
      purpose: "Buy",
      budgetMin: "10000000",
      budgetMax: "15000000",
      timeline: "ThreeToSixMonths",
      source: "Referral",
      notes: "Interested in premium villas",
      tags: "luxury",
      status: "Qualified"
    }
  ];

  const downloadSample = () => {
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
      "notes",
      "tags",
      "status"
    ];

    const csvContent = [
      headers.join(","),
      ...sampleData.map(row => 
        headers.map(header => {
          const value = row[header as keyof typeof row];
          // Escape quotes and wrap in quotes if contains comma or quotes
          if (value && (value.includes(",") || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value || "";
        }).join(",")
      )
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "buyer_leads_sample.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile && selectedFile.type === "text/csv") {
      setFile(selectedFile);
      setImportResults(null);
    } else {
      toast.error("Please select a valid CSV file");
    }
  };

  const validateRow = (row: any, index: number): { valid: boolean; error?: string } => {
    try {
      // Convert string numbers to numbers
      const processedRow = {
        ...row,
        budgetMin: row.budgetMin ? parseInt(row.budgetMin) : undefined,
        budgetMax: row.budgetMax ? parseInt(row.budgetMax) : undefined,
        tags: row.tags ? row.tags.split(",").map((t: string) => t.trim()) : [],
      };

      csvRowSchema.parse(processedRow);
      return { valid: true };
    } catch (error) {
      if (error instanceof Error) {
        return { valid: false, error: error.message };
      }
      return { valid: false, error: "Validation failed" };
    }
  };

  const processCSV = async (csvText: string) => {
    const lines = csvText.trim().split("\n");
    if (lines.length < 2) {
      throw new Error("CSV must have at least a header and one data row");
    }

    const headers = lines[0].split(",").map(h => h.trim().replace(/^"|"$/g, ""));
    const rows = lines.slice(1);

    if (rows.length > 200) {
      throw new Error("Maximum 200 rows allowed");
    }

    const errors: ImportError[] = [];
    const validRows: CSVRow[] = [];

    // Validate each row
    rows.forEach((line, index) => {
      const values = line.split(",").map(v => v.trim().replace(/^"|"$/g, ""));
      const rowData: any = {};
      
      headers.forEach((header, i) => {
        rowData[header] = values[i] || "";
      });

      const validation = validateRow(rowData, index + 2); // +2 for header and 1-based indexing
      if (!validation.valid) {
        errors.push({
          row: index + 2,
          message: validation.error || "Unknown error",
          data: rowData,
        });
      } else {
        validRows.push({
          ...rowData,
          budgetMin: rowData.budgetMin ? parseInt(rowData.budgetMin) : undefined,
          budgetMax: rowData.budgetMax ? parseInt(rowData.budgetMax) : undefined,
          tags: rowData.tags ? rowData.tags.split(",").map((t: string) => t.trim()) : [],
        });
      }
    });

    return { validRows, errors };
  };

  const handleImport = async () => {
    if (!file) {
      toast.error("Please select a file");
      return;
    }

    setIsProcessing(true);
    try {
      const text = await file.text();
      const { validRows, errors } = await processCSV(text);

      if (validRows.length === 0) {
        setImportResults({
          successful: 0,
          failed: errors.length,
          errors,
        });
        return;
      }

      // Import valid rows
      const response = await fetch("/api/buyers/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ buyers: validRows }),
      });

      const result = await response.json();

      if (response.ok) {
        setImportResults({
          successful: result.imported,
          failed: errors.length + (result.errors?.length || 0),
          errors: [
            ...errors,
            ...(result.errors || []).map((err: any, index: number) => ({
              row: validRows.length + index + 1,
              message: err.message,
            })),
          ],
        });
        toast.success(`Imported ${result.imported} buyers successfully`);
      } else {
        toast.error(result.error || "Import failed");
      }
    } catch (error) {
      console.error("Import error:", error);
      toast.error(error instanceof Error ? error.message : "Import failed");
    } finally {
      setIsProcessing(false);
    }
  };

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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Import Buyer Leads</h1>
        <p className="text-gray-600 dark:text-gray-300">Import buyer leads from a CSV file</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload CSV File
            </CardTitle>
            <CardDescription>
              Upload a CSV file with buyer leads. Maximum 200 rows allowed.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="hidden"
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="outline"
                className="w-full"
              >
                <Upload className="h-4 w-4 mr-2" />
                Select CSV File
              </Button>
            </div>

            {file && (
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="font-medium">{file.name}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                onClick={downloadSample}
                variant="outline"
                className="flex-1"
              >
                <Download className="h-4 w-4 mr-2" />
                Download Sample
              </Button>
              <Button
                onClick={handleImport}
                disabled={!file || isProcessing}
                className="flex-1"
              >
                {isProcessing ? "Processing..." : "Import"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Instructions</CardTitle>
            <CardDescription>
              Follow these guidelines for successful import
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Required Columns:</h4>
                <ul className="text-sm space-y-1">
                  <li>• fullName (2-80 characters)</li>
                  <li>• phone (10-15 digits)</li>
                  <li>• city (Chandigarh|Mohali|Zirakpur|Panchkula|Other)</li>
                  <li>• propertyType (Apartment|Villa|Plot|Office|Retail)</li>
                  <li>• purpose (Buy|Rent)</li>
                  <li>• timeline (0-3m|3-6m|&gt;6m|Exploring)</li>
                  <li>• source (Website|Referral|Walk-in|Call|Other)</li>
                </ul>
              </div>

              <div>
                <h4 className="font-medium mb-2">Optional Columns:</h4>
                <ul className="text-sm space-y-1">
                  <li>• email (valid email)</li>
                  <li>• bhk (Studio|1|2|3|4) - required for Apartment/Villa</li>
                  <li>• budgetMin, budgetMax (numbers in INR)</li>
                  <li>• notes (max 1000 characters)</li>
                  <li>• tags (comma-separated)</li>
                  <li>• status (New|Qualified|Contacted|Visited|Negotiation|Converted|Dropped)</li>
                </ul>
              </div>

              <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <span className="font-medium text-yellow-800 dark:text-yellow-200">Important:</span>
                </div>
                <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                  <li>• budgetMax must be ≥ budgetMin if both present</li>
                  <li>• Maximum 200 rows per import</li>
                  <li>• Invalid rows will be skipped</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results */}
      {importResults && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Import Results</CardTitle>
            <CardDescription>
              Summary of the import operation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-600">
                  {importResults.successful}
                </div>
                <div className="text-sm text-green-600">Successful</div>
              </div>
              <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <XCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-red-600">
                  {importResults.failed}
                </div>
                <div className="text-sm text-red-600">Failed</div>
              </div>
            </div>

            {importResults.errors.length > 0 && (
              <div>
                <h4 className="font-medium mb-3">Errors:</h4>
                <div className="max-h-96 overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Row</TableHead>
                        <TableHead>Error</TableHead>
                        <TableHead>Data</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {importResults.errors.map((error, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{error.row}</TableCell>
                          <TableCell className="text-red-600">{error.message}</TableCell>
                          <TableCell className="text-sm">
                            <pre className="text-xs bg-gray-100 dark:bg-gray-800 p-2 rounded overflow-x-auto">
                              {JSON.stringify(error.data, null, 2)}
                            </pre>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}