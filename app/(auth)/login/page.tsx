import { LoginCard } from "@/components/auth/LoginCard";
import { Navbar } from "@/components/layout/Navbar";

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export const instant = false;

export default async function LoginPage({
  searchParams,
}: LoginPageProps) {
  const { error } = await searchParams;

  return (
    <div className="min-h-screen bg-background">
      <Navbar showAuthCta={false} />
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4 md:p-8">
        <LoginCard hasOAuthError={error === "oauth"} />
      </main>
    </div>
  );
}
