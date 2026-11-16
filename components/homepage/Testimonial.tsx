import Image from "next/image";

export function Testimonial() {
  return (
    <section className="border-y border-border bg-surface px-6 py-20 text-center md:py-24">
      <div className="mx-auto max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Success stories
        </p>
        <blockquote className="mt-5 text-2xl font-medium leading-tight tracking-[-0.02em] text-text-slate md:text-3xl">
          “I used to spend my evenings copy-pasting resumes. Now I open my
          dashboard to see interviews waiting. It feels like cheating. Had 3
          offers on the table simultaneously.”
        </blockquote>
        <div className="mt-7 flex items-center justify-center gap-3">
          <Image
            src="/images/user-icon.png"
            alt="Tom Wilson"
            width={32}
            height={32}
            className="rounded-full"
          />
          <div className="text-left">
            <p className="text-xs font-semibold text-text-primary">Tom Wilson</p>
            <p className="text-xs text-text-muted">Junior Developer</p>
          </div>
        </div>
      </div>
    </section>
  );
}
