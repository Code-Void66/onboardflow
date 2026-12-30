"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, FileUp, MessageSquareText, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  submitApprovalAction,
  submitFileUploadAction,
  submitInfoInputAction,
} from "@/app/portal/[token]/actions";

type Item = {
  id: string;
  title: string;
  description: string | null;
  type: "FILE_UPLOAD" | "APPROVAL" | "INFO_INPUT";
  status: "PENDING" | "SUBMITTED" | "APPROVED" | "CHANGES_REQUESTED";
  fileUrl: string | null;
  clientNote: string | null;
  order: number;
};

function formatStatus(status: string) {
  return status
    .toLowerCase()
    .split("_")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");
}

function statusBadgeVariant(status: string) {
  switch (status) {
    case "APPROVED":
      return "default" as const;
    case "SUBMITTED":
      return "secondary" as const;
    case "CHANGES_REQUESTED":
      return "destructive" as const;
    default:
      return "outline" as const;
  }
}

function typeMeta(type: Item["type"]) {
  switch (type) {
    case "FILE_UPLOAD":
      return { label: "File / Link", icon: FileUp };
    case "INFO_INPUT":
      return { label: "Info needed", icon: MessageSquareText };
    case "APPROVAL":
      return { label: "Approval", icon: ShieldCheck };
  }
}

export function PortalItemCard({
  token,
  index,
  item,
  brandColor,
}: {
  token: string;
  index: number;
  item: Item;
  brandColor: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [fileUrl, setFileUrl] = useState(item.fileUrl ?? "");
  const [fileNote, setFileNote] = useState(item.type === "FILE_UPLOAD" ? (item.clientNote ?? "") : "");
  const [infoNote, setInfoNote] = useState(item.type === "INFO_INPUT" ? (item.clientNote ?? "") : "");
  const [approvalComment, setApprovalComment] = useState(
    item.type === "APPROVAL" && item.status === "CHANGES_REQUESTED" ? (item.clientNote ?? "") : ""
  );

  const meta = typeMeta(item.type);
  const Icon = meta.icon;

  function onSubmitFile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const res = await submitFileUploadAction({
        token,
        itemId: item.id,
        fileUrl,
        clientNote: fileNote,
      });
      if (!res.ok) {
        toast.error("Could not submit", { description: res.error });
        return;
      }
      toast.success("Link submitted", { description: "Thanks — your submission was saved." });
    });
  }

  function onSubmitInfo(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const res = await submitInfoInputAction({
        token,
        itemId: item.id,
        clientNote: infoNote,
      });
      if (!res.ok) {
        toast.error("Could not submit", { description: res.error });
        return;
      }
      toast.success("Response submitted", { description: "Thanks — your response was saved." });
    });
  }

  function onApprove() {
    startTransition(async () => {
      const res = await submitApprovalAction({
        token,
        itemId: item.id,
        decision: "APPROVED",
        comment: approvalComment,
      });
      if (!res.ok) {
        toast.error("Could not submit approval", { description: res.error });
        return;
      }
      toast.success("Approved", { description: "Thanks for your approval." });
    });
  }

  function onRequestChanges() {
    startTransition(async () => {
      const res = await submitApprovalAction({
        token,
        itemId: item.id,
        decision: "CHANGES_REQUESTED",
        comment: approvalComment,
      });
      if (!res.ok) {
        toast.error("Could not request changes", { description: res.error });
        return;
      }
      toast.success("Changes requested", { description: "Your feedback was sent to the agency." });
    });
  }

  return (
    <Card className="overflow-hidden border-slate-200">
      <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex size-7 items-center justify-center rounded-full text-xs font-semibold text-white"
              style={{ backgroundColor: brandColor }}
            >
              {index}
            </span>
            <CardTitle className="text-base text-slate-900">{item.title}</CardTitle>
            <Badge variant={statusBadgeVariant(item.status)}>{formatStatus(item.status)}</Badge>
          </div>
          {item.description && (
            <CardDescription className="text-slate-600">{item.description}</CardDescription>
          )}
          <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Icon className="size-3.5" />
            {meta.label}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {item.status === "CHANGES_REQUESTED" && item.clientNote && (
          <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            <p className="font-medium">Changes requested</p>
            <p className="mt-1 whitespace-pre-wrap">{item.clientNote}</p>
          </div>
        )}

        {item.type === "FILE_UPLOAD" && (
          <form onSubmit={onSubmitFile} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`file-url-${item.id}`}>File or link URL</Label>
              <Input
                id={`file-url-${item.id}`}
                type="url"
                placeholder="https://drive.google.com/..."
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                required
              />
              <p className="text-xs text-slate-500">
                Paste a link to Google Drive, Dropbox, Figma, Notion, etc.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor={`file-note-${item.id}`}>Note (optional)</Label>
              <Textarea
                id={`file-note-${item.id}`}
                placeholder="Anything the agency should know..."
                value={fileNote}
                onChange={(e) => setFileNote(e.target.value)}
                rows={3}
              />
            </div>
            {item.fileUrl && item.status !== "PENDING" && (
              <p className="text-xs text-slate-500">
                Current submission:{" "}
                <a
                  href={item.fileUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="underline underline-offset-4"
                  style={{ color: brandColor }}
                >
                  {item.fileUrl}
                </a>
              </p>
            )}
            <Button type="submit" disabled={isPending} style={{ backgroundColor: brandColor }} className="text-white hover:opacity-90">
              {isPending ? "Saving..." : item.status === "PENDING" ? "Submit link" : "Update submission"}
            </Button>
          </form>
        )}

        {item.type === "INFO_INPUT" && (
          <form onSubmit={onSubmitInfo} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`info-${item.id}`}>Your response</Label>
              <Textarea
                id={`info-${item.id}`}
                placeholder="Type your answer here..."
                value={infoNote}
                onChange={(e) => setInfoNote(e.target.value)}
                rows={5}
                required
              />
            </div>
            <Button type="submit" disabled={isPending} style={{ backgroundColor: brandColor }} className="text-white hover:opacity-90">
              {isPending ? "Saving..." : item.status === "PENDING" ? "Submit response" : "Update response"}
            </Button>
          </form>
        )}

        {item.type === "APPROVAL" && (
          <div className="space-y-4">
            {item.fileUrl && (
              <p className="text-sm text-slate-600">
                Reference:{" "}
                <a
                  href={item.fileUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="underline underline-offset-4"
                  style={{ color: brandColor }}
                >
                  {item.fileUrl}
                </a>
              </p>
            )}
            <div className="space-y-2">
              <Label htmlFor={`approval-comment-${item.id}`}>
                Comment {item.status === "PENDING" ? "(optional for approval, required for changes)" : "(required if requesting changes)"}
              </Label>
              <Textarea
                id={`approval-comment-${item.id}`}
                placeholder="Add feedback or approval notes..."
                value={approvalComment}
                onChange={(e) => setApprovalComment(e.target.value)}
                rows={4}
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                disabled={isPending}
                onClick={onApprove}
                style={{ backgroundColor: brandColor }}
                className="text-white hover:opacity-90"
              >
                <CheckCircle2 className="size-4" />
                {isPending ? "Saving..." : "Approve"}
              </Button>
              <Button type="button" variant="outline" disabled={isPending} onClick={onRequestChanges}>
                Request changes
              </Button>
            </div>
            {item.status === "APPROVED" && (
              <p className="text-sm text-green-700">You approved this item. You can still request changes if needed.</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
