import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useCreateReport } from "@/queries/reports/report.mutation";
import { ReportReason, ReportTargetType } from "@/types/report";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: ReportTargetType;
  targetId: string;
}

const DEFAULT_REASONS: ReportReason[] = [
  "Spam",
  "Harassment",
  "Inappropriate Content",
  "Self-harm",
  "Misinformation",
  "Other",
];

const MARKETPLACE_REASONS: ReportReason[] = [
  "Scam",
  "Fraud",
  "Counterfeit",
  "Spam",
  "Harassment",
  "Other",
];

export default function ReportModal({ isOpen, onClose, targetType, targetId }: ReportModalProps) {
  const [reason, setReason] = useState<ReportReason | undefined>(undefined);
  const [description, setDescription] = useState("");
  const { mutate: createReport, isPending } = useCreateReport();

  const handleSubmit = () => {
    if (!reason) return;

    createReport(
      {
        targetType,
        targetId,
        reason,
        description,
      },
      {
        onSuccess: () => {
          onClose();
          setReason(undefined);
          setDescription("");
        },
      },
    );
  };

  const reasons = targetType === "Marketplace" ? MARKETPLACE_REASONS : DEFAULT_REASONS;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Report {targetType}</DialogTitle>
          <DialogDescription>Please select a problem to continue.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <RadioGroup
            onValueChange={(val) => setReason(val as ReportReason)}
            className="flex flex-col space-y-2"
          >
            {reasons.map((r) => (
              <div key={r} className="flex items-center space-x-2">
                <RadioGroupItem value={r} id={r} />
                <Label htmlFor={r}>{r}</Label>
              </div>
            ))}
          </RadioGroup>
          <div className="grid w-full gap-1.5">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="Please provide more details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!reason || isPending}>
            {isPending ? "Submitting..." : "Submit"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
