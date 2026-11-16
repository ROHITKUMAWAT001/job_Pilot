import { Navbar } from "@/components/layout/Navbar";

type ProtectedPlaceholderProps = {
  description: string;
  title: string;
};

export function ProtectedPlaceholder({
  description,
  title,
}: ProtectedPlaceholderProps) {
  return (
    <main className="min-h-screen bg-background">
      <Navbar showLogout />
      <section className="mx-auto max-w-[1440px] px-6 py-8">
        <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
          <h1 className="text-xl font-semibold text-text-primary">{title}</h1>
          <p className="mt-2 text-sm text-text-secondary">{description}</p>
        </div>
      </section>
    </main>
  );
}
