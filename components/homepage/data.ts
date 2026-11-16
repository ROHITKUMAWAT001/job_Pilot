export type FeatureItem = {
  title: string;
  description: string;
};

export type FeatureSectionData = {
  eyebrow: string;
  heading: string;
  items: FeatureItem[];
  image: string;
  imageAlt: string;
  imageFrameClass: string;
  imageSide: "left" | "right";
  accent: "accent" | "success";
};

export const firstFeatureItems: FeatureItem[] = [
  {
    title: "Find jobs that actually fit",
    description:
      "Search by title and location or paste a job link. Get matched roles you can quickly scan.",
  },
  {
    title: "Know the company before you apply",
    description:
      "Stop guessing what a company is about. JobPilot browses their site and gives you everything you need to apply with confidence.",
  },
  {
    title: "Keep track of every application",
    description:
      "Keep a clear view of every job you've found, tailored. Your activity and progress all stay in one simple place.",
  },
];

export const secondFeatureItems: FeatureItem[] = [
  {
    title: "Understand your match score",
    description:
      "See how your profile lines up with each role before you apply. Get a clear breakdown of what fits and what's missing.",
  },
  {
    title: "AI-powered job matching",
    description:
      "Stop guessing which jobs are worth applying to. JobPilot scores every role against your actual skills so you focus on the ones that matter.",
  },
  {
    title: "Focus on the right roles",
    description:
      "Filter out low fit jobs and stay on the ones that actually matter. Spend less time sorting and more time applying.",
  },
];

export const featureSections: FeatureSectionData[] = [
  {
    eyebrow: "Search smarter",
    heading: "Manage your job search with ease",
    items: firstFeatureItems,
    image: "/images/jobs-lists.png",
    imageAlt: "JobPilot jobs list with match scores and sources",
    imageFrameClass: "aspect-[1.4] bg-surface",
    imageSide: "right",
    accent: "accent",
  },
  {
    eyebrow: "Apply with confidence",
    heading: "Apply with more confidence, every time",
    items: secondFeatureItems,
    image: "/images/agnet-log.png",
    imageAlt: "JobPilot agent log showing an automated job search",
    imageFrameClass: "aspect-[1.35] bg-overlay",
    imageSide: "left",
    accent: "success",
  },
];
