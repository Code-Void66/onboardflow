"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateProjectStatusAction } from "@/app/dashboard/actions";

const STATUSES = [
  { value: "ONBOARDING", label: "Onboarding" },
  { value: "IN_REVIEW", label: "In review" },
  { value: "COMPLETED", label: "Completed" },
] as const;

type Status = (typeof STATUSES)[number]["value"];

export function ProjectStatusSelect({
  projectId,
  currentStatus,
}: {
  projectId: string;
  currentStatus: string;
}) {
  const [value, setValue] = useState<Status>(currentStatus as Status);
  const [isPending, startTransition] = useTransition();

  function onChange(next: string) {
    const status = next as Status;
    setValue(status);
    startTransition(async () => {
      const res = await updateProjectStatusAction({ projectId, status });
      if (!res.ok) {
        toast.error("Could not update status", { description: res.error });
        setValue(currentStatus as Status);
        return;
      }
      toast.success("Project status updated");
    });
  }

  return (
    <div className="w-[180px]">
      <Select value={value} onValueChange={onChange} disabled={isPending}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          {STATUSES.map((s) => (
            <SelectItem key={s.value} value={s.value}>
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
