import { ProtectedPlaceholder } from "@/components/auth/ProtectedPlaceholder";
import { requireAuthenticatedUser } from "@/lib/require-auth";

export const instant = false;

export default async function DashboardPage() {
  await requireAuthenticatedUser();

  return (
    <ProtectedPlaceholder
      title="Dashboard"
      description="You are signed in and ready to begin your job search."
    />
  );
}
