export type ReportTargetType = "User" | "Post" | "Community" | "Comment" | "Marketplace";
export type ReportStatus = "PENDING" | "RESOLVED" | "DISMISSED";
export type ReportReason =
  | "Spam"
  | "Harassment"
  | "Inappropriate Content"
  | "Self-harm"
  | "Misinformation"
  | "Scam"
  | "Fraud"
  | "Counterfeit"
  | "Other";

export interface IReport {
  _id: string;
  reporter: string; // ID of the reporter
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  description?: string;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReportPayload {
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  description?: string;
}
