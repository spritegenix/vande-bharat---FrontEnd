"use client";
import { useState } from "react";
import { CheckCircle, XCircle, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { useAdminReports } from "@/queries/admin/admin.queries";
import { useUpdateReportStatusMutation } from "@/queries/admin/admin.mutation";

export default function ReportsPage() {
  const [filterType, setFilterType] = useState("All"); // All, User, Post, Community
  const { data, isLoading } = useAdminReports(filterType, "PENDING");
  const { mutate: updateReportStatus } = useUpdateReportStatusMutation();

  const reports = data?.data?.reports || [];

  const categories = ["All", "User", "Post", "Community", "Comment"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Reports Management</h1>
      </div>

      <div className="w-full">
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
          ) : reports.length === 0 ? (
            <div className="py-10 text-center text-gray-500">No pending reports found.</div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <ul role="list" className="divide-y divide-gray-200">
                  {reports.map((report: any) => (
                    <li key={report._id} className="px-6 py-5 hover:bg-gray-50">
                      <div className="flex items-center justify-between space-x-4">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-gray-900">
                            {report.targetType} reported for{" "}
                            <span className="text-orange-600">{report.reason}</span>
                          </p>
                          <p className="truncate text-sm text-gray-500">
                            Reported by{" "}
                            <span className="font-medium">
                              {report.reporter?.name || "Unknown"}
                            </span>
                          </p>
                          {report.description && (
                            <p className="mt-1 max-w-xl rounded bg-gray-50 p-2 text-sm text-gray-600">
                              "{report.description}"
                            </p>
                          )}
                        </div>
                        <div className="flex shrink-0 space-x-2">
                          {/* View Content (Placeholder for now, typically would open modal or new tab) */}
                          <Button variant="outline" size="sm" className="h-8">
                            <Eye className="mr-1 h-4 w-4" />
                            View
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              updateReportStatus({ reportId: report._id, status: "DISMISSED" })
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
                              updateReportStatus({ reportId: report._id, status: "RESOLVED" })
                            }
                            className="h-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                          >
                            <XCircle className="mr-1 h-4 w-4" />
                            Resolve (Take Action)
                          </Button>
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
    </div>
  );
}
