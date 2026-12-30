export type TemplateItemType = "FILE_UPLOAD" | "INFO_INPUT" | "APPROVAL";

export type TemplateItem = {
  title: string;
  description: string;
  type: TemplateItemType;
};

export type TemplateKey = "website-launch" | "brand-identity" | "blank";

export const STARTER_TEMPLATES: Record<
  Exclude<TemplateKey, "blank">,
  { label: string; items: TemplateItem[] }
> = {
  "website-launch": {
    label: "Website Launch",
    items: [
      {
        title: "Brand Logo & Assets",
        description:
          "Upload a link to your logo files, brand colors, and any existing design assets.",
        type: "FILE_UPLOAD",
      },
      {
        title: "Domain & Hosting Access",
        description:
          "Provide your domain registrar/hosting login details or invite access (share a secure link or notes).",
        type: "INFO_INPUT",
      },
      {
        title: "Homepage Copy & Bio",
        description:
          "Share your homepage headline, key services, about/bio, and primary call-to-action.",
        type: "INFO_INPUT",
      },
      {
        title: "Reference Websites",
        description:
          "Upload or link 2-3 websites you like and note what you like about each.",
        type: "FILE_UPLOAD",
      },
      {
        title: "Final Design Sign-Off",
        description:
          "Review the final website design and approve it for launch, or request changes.",
        type: "APPROVAL",
      },
    ],
  },
  "brand-identity": {
    label: "Brand Identity",
    items: [
      {
        title: "Target Audience & Competitors",
        description:
          "Describe your ideal customer, top competitors, and what makes your brand different.",
        type: "INFO_INPUT",
      },
      {
        title: "Inspiration & Moodboard Links",
        description:
          "Share links to inspiration, moodboards, or brands whose visual style you admire.",
        type: "FILE_UPLOAD",
      },
      {
        title: "Brand Questionnaire",
        description:
          "Provide your brand name, tagline (if any), voice/tone, and any must-have or must-avoid elements.",
        type: "INFO_INPUT",
      },
      {
        title: "Primary Logo Concept Approval",
        description:
          "Review the presented logo concept and approve it, or request changes with feedback.",
        type: "APPROVAL",
      },
      {
        title: "Brand Guidelines Sign-Off",
        description:
          "Confirm the final brand guidelines package is approved for handoff.",
        type: "APPROVAL",
      },
    ],
  },
};

export const TEMPLATE_OPTIONS: { value: TemplateKey; label: string }[] = [
  { value: "website-launch", label: "Website Launch" },
  { value: "brand-identity", label: "Brand Identity" },
  { value: "blank", label: "Blank Project" },
];

export function getTemplateItems(key: TemplateKey): TemplateItem[] {
  if (key === "blank") return [];
  return STARTER_TEMPLATES[key].items;
}
