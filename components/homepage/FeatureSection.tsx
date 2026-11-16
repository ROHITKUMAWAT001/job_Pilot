import Image from "next/image";

import type { FeatureItem, FeatureSectionData } from "@/components/homepage/data";

type FeatureListProps = {
  items: FeatureItem[];
  accent: FeatureSectionData["accent"];
};

function FeatureList({ items, accent }: FeatureListProps) {
  const accentBorderClass =
    accent === "accent" ? "border-accent" : "border-success";

  return (
    <div className="divide-y divide-border">
      {items.map((item, index) => (
        <div
          key={item.title}
          className={`px-6 py-5 ${index === 0 ? `border-l-2 ${accentBorderClass}` : ""}`}
        >
          <h3 className="text-sm font-semibold text-text-primary">{item.title}</h3>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            {item.description}
          </p>
        </div>
      ))}
    </div>
  );
}

type FeatureSectionProps = {
  section: FeatureSectionData;
};

export function FeatureSection({ section }: FeatureSectionProps) {
  const isImageOnLeft = section.imageSide === "left";
  const imageOrderClass = isImageOnLeft ? "order-2 md:order-1" : "";
  const contentOrderClass = isImageOnLeft ? "order-1 md:order-2" : "";
  const contentBorderClass = isImageOnLeft
    ? "md:border-l"
    : "md:border-r";

  return (
    <section className="mx-auto grid max-w-[1440px] border-x border-border bg-surface md:grid-cols-2">
      <div
        className={`${contentOrderClass} border-b border-border p-8 md:border-b-0 md:p-14 ${contentBorderClass}`}
      >
        <p
          className={
            section.accent === "accent"
              ? "text-xs font-semibold uppercase tracking-[0.18em] text-accent"
              : "text-xs font-semibold uppercase tracking-[0.18em] text-success"
          }
        >
          {section.eyebrow}
        </p>
        <h2 className="mt-4 max-w-md text-3xl font-semibold leading-tight tracking-[-0.03em] text-text-slate">
          {section.heading}
        </h2>
        <div className="mt-8">
          <FeatureList items={section.items} accent={section.accent} />
        </div>
      </div>
      <div
        className={`${imageOrderClass} flex items-center bg-surface-secondary p-6 md:p-12`}
      >
        <div
          className={`relative w-full overflow-hidden rounded-xl border border-border shadow-sm ${section.imageFrameClass}`}
        >
          <Image
            src={section.image}
            alt={section.imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-contain"
          />
        </div>
      </div>
    </section>
  );
}
