"use client";

import { useTransition } from "react";
import { ArrowDown, ArrowUp, Check, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  deleteChecklistItemAction,
  reorderChecklistItemAction,
  reviewChecklistItemAction,
} from "@/app/dashboard/actions";

export function ItemActions({
  projectId,
  itemId,
  status,
  isFirst,
  isLast,
}: {
  projectId: string;
  itemId: string;
  status: string;
  isFirst: boolean;
  isLast: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  function review(nextStatus: "APPROVED" | "CHANGES_REQUESTED") {
    startTransition(async () => {
      const res = await reviewChecklistItemAction({ projectId, itemId, status: nextStatus });
      if (!res.ok) {
        toast.error("Action failed", { description: res.error });
        return;
      }
      toast.success(nextStatus === "APPROVED" ? "Item approved" : "Changes requested");
    });
  }

  function move(direction: "up" | "down") {
    startTransition(async () => {
      const res = await reorderChecklistItemAction({ projectId, itemId, direction });
      if (!res.ok) {
        toast.error("Could not reorder item", { description: res.error });
      }
    });
  }

  function remove() {
    if (!confirm("Delete this checklist item?")) return;
    startTransition(async () => {
      const res = await deleteChecklistItemAction({ projectId, itemId });
      if (!res.ok) {
        toast.error("Could not delete item", { description: res.error });
        return;
      }
      toast.success("Item deleted");
    });
  }

  const canReview = status === "SUBMITTED" || status === "CHANGES_REQUESTED" || status === "PENDING";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        size="sm"
        variant="default"
        disabled={isPending || !canReview}
        onClick={() => review("APPROVED")}
      >
        <Check className="size-4" />
        Approve
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={isPending || !canReview}
        onClick={() => review("CHANGES_REQUESTED")}
      >
        <X className="size-4" />
        Request changes
      </Button>
      <div className="ml-auto flex items-center gap-2">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled={isPending || isFirst}
          onClick={() => move("up")}
          aria-label="Move up"
        >
          <ArrowUp className="size-4" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled={isPending || isLast}
          onClick={() => move("down")}
          aria-label="Move down"
        >
          <ArrowDown className="size-4" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled={isPending}
          onClick={remove}
          aria-label="Delete item"
        >
          <Trash2 className="size-4 text-destructive" />
        </Button>
      </div>
    </div>
  );
}
