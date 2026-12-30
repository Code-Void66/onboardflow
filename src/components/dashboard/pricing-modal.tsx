"use client";

import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function PricingModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Upgrade to Pro</DialogTitle>
          <DialogDescription>
            Unlock unlimited clients and custom branding for your client portals.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Free</CardTitle>
                <Badge variant="secondary">$0</Badge>
              </div>
              <p className="text-sm text-muted-foreground">For getting started</p>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Feature>1 active client</Feature>
              <Feature>Unlimited projects per client</Feature>
              <Feature>Magic link client portal</Feature>
              <Feature>Checklist approvals & submissions</Feature>
              <Feature muted>Default OnboardFlow branding only</Feature>
            </CardContent>
          </Card>

          <Card className="border-primary/40 shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Pro</CardTitle>
                <Badge>$29/mo</Badge>
              </div>
              <p className="text-sm text-muted-foreground">For growing agencies</p>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Feature>Unlimited clients</Feature>
              <Feature>Unlimited projects</Feature>
              <Feature>Magic link client portal</Feature>
              <Feature>Checklist approvals & submissions</Feature>
              <Feature>Custom logo & brand color on portals</Feature>
              <div className="pt-3">
                <Button asChild className="w-full">
                  <Link href="/dashboard/settings?tab=billing">
                    <Sparkles className="size-4" />
                    Go to Billing & upgrade
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Feature({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return (
    <div className={`flex items-start gap-2 ${muted ? "text-muted-foreground" : ""}`}>
      <Check className={`mt-0.5 size-4 ${muted ? "text-muted-foreground" : "text-primary"}`} />
      <span>{children}</span>
    </div>
  );
}
