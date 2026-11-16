import { redirect } from "next/navigation";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { FeatureSection } from "@/components/homepage/FeatureSection";
import { featureSections } from "@/components/homepage/data";
import { FinalCta } from "@/components/homepage/FinalCta";
import { Hero } from "@/components/homepage/Hero";
import { ProductPreview } from "@/components/homepage/ProductPreview";
import { Testimonial } from "@/components/homepage/Testimonial";
import { createInsforgeServer } from "@/lib/insforge-server";

export const instant = false;

export default async function Home() {
  const insforge = await createInsforgeServer();
  const { data, error } = await insforge.auth.getCurrentUser();

  if (!error && data?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <ProductPreview />
      {featureSections.map((section) => (
        <FeatureSection key={section.heading} section={section} />
      ))}
      <Testimonial />
      <FinalCta />
      <Footer />
    </main>
  );
}
