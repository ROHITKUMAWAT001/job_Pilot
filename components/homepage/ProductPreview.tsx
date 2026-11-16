import Image from "next/image";

export function ProductPreview() {
  return (
    <section className="border-b border-border bg-surface-secondary px-6 py-10 md:py-14">
      <div className="mx-auto max-w-5xl">
        <div className="relative aspect-[16/7] overflow-hidden rounded-xl border border-border bg-surface shadow-lg">
          <Image
            src="/images/dashboard-demo.png"
            alt="JobPilot dashboard showing job search activity and analytics"
            fill
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover object-top"
            priority
          />
        </div>
      </div>
    </section>
  );
}
