"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function CopyMagicLinkButton({
  token,
  variant = "outline",
  size = "sm",
  label = "Copy magic link",
}: {
  token: string;
  variant?: "outline" | "default" | "secondary" | "ghost";
  size?: "sm" | "default" | "lg" | "icon";
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    const url = `${window.location.origin}/portal/${token}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Magic link copied", {
        description: "Share this link with your client.",
      });
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Could not copy link", { description: url });
    }
  }

  return (
    <Button type="button" variant={variant} size={size} onClick={onCopy}>
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      {label}
    </Button>
  );
}
