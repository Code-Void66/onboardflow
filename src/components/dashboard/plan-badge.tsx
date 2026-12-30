"use client";

import { useState } from "react";
import Link from "next/link";
import { Settings, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PricingModal } from "@/components/dashboard/pricing-modal";

export function PlanBadge({
  plan,
  clientCount,
}: {
  plan: "FREE" | "PRO";
  clientCount: number;
}) {
  const [open, setOpen] = useState(false);
  const isFree = plan === "FREE";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={isFree ? "View Pro plan" : "View plan details"}
        title={isFree ? "Upgrade to Pro" : "Plan details"}
      >
        <Badge variant={isFree ? "secondary" : "default"} className="cursor-pointer">
          {plan}
        </Badge>
      </button>
      <Badge variant="outline">
        {clientCount} {clientCount === 1 ? "client" : "clients"}
        {isFree ? " (1 / 1 on Free)" : ""}
      </Badge>
      {isFree && (
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          <Sparkles className="size-4" />
          Upgrade
        </Button>
      )}
      <Button asChild variant="ghost" size="sm">
        <Link href="/dashboard/settings">
          <Settings className="size-4" />
          Settings
        </Link>
      </Button>
      <PricingModal open={open} onOpenChange={setOpen} />
    </>
  );
}
