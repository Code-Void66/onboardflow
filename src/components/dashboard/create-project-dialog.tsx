"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClientAndProjectAction } from "@/app/dashboard/actions";
import { TEMPLATE_OPTIONS, type TemplateKey } from "@/lib/templates";
import { PricingModal } from "@/components/dashboard/pricing-modal";

export function CreateProjectDialog({ disabled }: { disabled?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pricingOpen, setPricingOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [template, setTemplate] = useState<TemplateKey>("website-launch");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const result = await createClientAndProjectAction({
      clientName: String(form.get("clientName") || ""),
      clientEmail: String(form.get("clientEmail") || ""),
      companyName: String(form.get("companyName") || ""),
      projectTitle: String(form.get("projectTitle") || ""),
      template,
    });

    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      toast.error("Could not create project", { description: result.error });
      if (result.error.toLowerCase().includes("free plan")) {
        setPricingOpen(true);
      }
      return;
    }

    toast.success("Project created", { description: "Magic link is ready to share." });
    setOpen(false);
    router.refresh();
  }

  if (disabled) {
    return (
      <>
        <Button onClick={() => setPricingOpen(true)}>
          <Plus className="size-4" />
          New client & project
        </Button>
        <PricingModal open={pricingOpen} onOpenChange={setPricingOpen} />
      </>
    );
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button>
            <Plus className="size-4" />
            New client & project
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>New client & project</DialogTitle>
            <DialogDescription>
              Create a client, a project, and a starter checklist. You&apos;ll get a magic link to share.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="clientName">Client name</Label>
                <Input id="clientName" name="clientName" placeholder="Jane Smith" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="clientEmail">Client email</Label>
                <Input id="clientEmail" name="clientEmail" type="email" placeholder="jane@acme.com" required />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="companyName">Company name</Label>
                <Input id="companyName" name="companyName" placeholder="Acme Co" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="projectTitle">Project title</Label>
                <Input id="projectTitle" name="projectTitle" placeholder="Website Launch" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Starter template</Label>
              <Select value={template} onValueChange={(v) => setTemplate(v as TemplateKey)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a template" />
                </SelectTrigger>
                <SelectContent>
                  {TEMPLATE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create project"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <PricingModal open={pricingOpen} onOpenChange={setPricingOpen} />
    </>
  );
}
