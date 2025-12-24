"use client";
import { useState } from "react";
import { CheckCircle, XCircle, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { useAdminReports } from "@/queries/admin/admin.queries";
import { useUpdateReportStatusMutation } from "@/queries/admin/admin.mutation";
import AdminReportViewModal from "@/components/admin/AdminReportViewModal";

export default function ReportsPage() {
  const [filterType, setFilterType] = useState("All"); // All, User, Post, Community
  const [status, setStatus] = useState("PENDING"); // PENDING, RESOLVED, DISMISSED
  const { data, isLoading, isError } = useAdminReports(filterType, status);
  const { mutate: updateReportStatus } = useUpdateReportStatusMutation();

  const reports = data?.data?.reports || [];

  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const handleViewReport = (report: any) => {
    setSelectedReport(report);
    setIsViewModalOpen(true);
  };

  const categories = ["All", "User", "Post", "Community", "Comment", "Marketplace"];
  const statuses = ["PENDING", "RESOLVED", "DISMISSED"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Reports Management</h1>
      </div>

      <div className="w-full">
        {/* Status Tabs */}
        <div className="mb-6">
          <Tabs defaultValue="PENDING" value={status} onValueChange={setStatus} className="w-full">
            <TabsList>
              {statuses.map((s) => (
                <TabsTrigger key={s} value={s} className="w-32">
                  {s.charAt(0) + s.slice(1).toLowerCase()}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Filter Tabs */}
        <Tabs
          defaultValue="All"
          value={filterType}
          onValueChange={setFilterType}
          className="w-full"
        >
          <TabsList className="mb-4">
            {categories.map((category) => (
              <TabsTrigger key={category} value={category}>
                {category}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="mt-6">
          {isLoading ? (
            <div className="py-10 text-center">Loading...</div>
          ) : isError ? (
            <div className="py-10 text-center text-red-500">
              Failed to load reports. Please check your connection or permissions.
            </div>
          ) : reports.length === 0 ? (
            <div className="py-10 text-center text-gray-500">
              No {status.toLowerCase()} reports found.
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <ul role="list" className="divide-y divide-gray-200">
                  {reports.map((report: any) => (
                    <li
                      key={report._id}
                      className="px-6 py-5 hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <div className="flex items-center justify-between space-x-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-medium text-orange-800">
                              {report.reportCount} Reports
                            </span>
                            <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                              {report.targetType} reported for{" "}
                              <span className="text-orange-600">
                                {Array.isArray(report.reasons)
                                  ? report.reasons.join(", ")
                                  : report.reason}
                              </span>
                            </p>
                          </div>
                          <p className="mt-1 truncate text-sm text-gray-500">
                            Reported by{" "}
                            <span className="font-medium">
                              {report.reporters?.[0]?.name || report.reporter?.name || "Unknown"}
                            </span>
                            {report.reporters?.length > 1 && (
                              <span> and {report.reporters.length - 1} others</span>
                            )}
                          </p>
                          {report.description && (
                            <p className="mt-1 max-w-xl rounded bg-gray-50 p-2 text-sm text-gray-600">
                              "{report.description}"
                            </p>
                          )}
                          {status !== "PENDING" && (
                            <p className="mt-1 text-xs text-gray-400">
                              {status === "RESOLVED" ? "Resolved" : "Dismissed"} on{" "}
                              {new Date(
                                report.latestReportAt || report.updatedAt,
                              ).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <div className="flex shrink-0 space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8"
                            onClick={() => handleViewReport(report)}
                          >
                            <Eye className="mr-1 h-4 w-4" />
                            View
                          </Button>

                          {status === "PENDING" ? (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  updateReportStatus({
                                    reportId: report.origReportId || report._id,
                                    status: "DISMISSED",
                                  })
                                }
                                className="h-8 text-green-600 hover:bg-green-50 hover:text-green-700"
                              >
                                <CheckCircle className="mr-1 h-4 w-4" />
                                Dismiss
                              </Button>

                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  updateReportStatus({
                                    reportId: report.origReportId || report._id,
                                    status: "RESOLVED",
                                  })
                                }
                                className="h-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                              >
                                <XCircle className="mr-1 h-4 w-4" />
                                Resolve
                              </Button>
                            </>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                updateReportStatus({
                                  reportId: report.origReportId || report._id,
                                  status: "PENDING",
                                })
                              }
                              className="h-8 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                            >
                              <CheckCircle className="mr-1 h-4 w-4" />
                              Undo
                            </Button>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <AdminReportViewModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        report={selectedReport}
      />
    </div>
  );
}
