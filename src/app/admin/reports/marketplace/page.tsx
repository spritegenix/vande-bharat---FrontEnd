"use client";
import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, CheckCircle, XCircle } from "lucide-react";
import { useAdminReports } from "@/queries/admin/admin.queries";
import { useUpdateReportStatusMutation } from "@/queries/admin/admin.mutation";
import AdminReportViewModal from "@/components/admin/AdminReportViewModal";
import { ReportStatus } from "@/types/report";

export default function MarketplaceReportsPage() {
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const { data, isLoading } = useAdminReports("Marketplace", statusFilter); // Locked to Marketplace
  const { mutate: updateStatus } = useUpdateReportStatusMutation();
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const reports = data?.data?.reports || [];

  const handleUpdateStatus = (reportId: string, status: "RESOLVED" | "DISMISSED") => {
    updateStatus({ reportId, status });
  };

  const handleViewReport = (report: any) => {
    setSelectedReport(report);
    setIsViewModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Marketplace Reports</h1>
        <div className="flex rounded-lg bg-gray-100 p-1">
          {["PENDING", "RESOLVED", "DISMISSED"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-all ${
                statusFilter === status
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              {status.charAt(0) + status.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Target</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Reporter</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center">
                    Loading reports...
                  </TableCell>
                </TableRow>
              ) : reports.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-gray-500">
                    No marketplace reports found.
                  </TableCell>
                </TableRow>
              ) : (
                reports.map((report: any) => (
                  <TableRow key={report._id}>
                    <TableCell className="font-medium">
                      {report.targetId?.title || report.targetId?.name || "Unknown Item"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{report.reason}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{report.reporter?.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>{new Date(report.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          report.status === "PENDING"
                            ? "secondary"
                            : report.status === "RESOLVED"
                              ? "default" // "success" if available, else default/primary
                              : "outline"
                        }
                        className={
                          report.status === "RESOLVED"
                            ? "bg-green-100 text-green-800 hover:bg-green-100"
                            : ""
                        }
                      >
                        {report.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8"
                          onClick={() => handleViewReport(report)}
                        >
                          <Eye className="mr-1 h-4 w-4" />
                          View
                        </Button>
                        {report.status === "PENDING" && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-green-600 hover:bg-green-50 hover:text-green-700"
                              onClick={() => handleUpdateStatus(report._id, "RESOLVED")}
                              title="Mark Resolved"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600"
                              onClick={() => handleUpdateStatus(report._id, "DISMISSED")}
                              title="Dismiss"
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AdminReportViewModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        report={selectedReport}
      />
    </div>
  );
}
